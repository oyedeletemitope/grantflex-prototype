import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { PGlite } from "@electric-sql/pglite";
import { levels, readinessItems } from "../src/curriculum";
import { freshProgress } from "../src/progress";
import type { Progress } from "../src/progress";
import { learningState } from "../src/lib/cloudProgress";
const alice = "11111111-1111-4111-8111-111111111111",
  bob = "22222222-2222-4222-8222-222222222222";
test("Database migration enforces account isolation, server scoring and progression", async () => {
  const db = new PGlite();
  try {
    await db.exec(
      `create role anon; create role authenticated; create schema auth; create table auth.users(id uuid primary key); insert into auth.users values('${alice}'),('${bob}'); create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$; grant usage on schema auth to authenticated; grant execute on function auth.uid() to authenticated;`,
    );
    const sql = await readFile(
      new URL("../supabase/migrations/001_grantflex.sql", import.meta.url),
      "utf8",
    );
    await db.exec(sql);
    await db.exec(sql); // safe to rerun
    await db.exec("set role anon");
    await assert.rejects(
      db.query("select public.grantflex_load()"),
      /permission denied/,
    );
    await db.exec("reset role");
    await db.exec("set role authenticated");
    await db.query("select set_config('request.jwt.claim.sub',$1,false)", [
      alice,
    ]);
    const call = async (name: string, args: unknown[] = []) => {
      const placeholders = args.map((_, i) => `$${i + 1}`).join(",");
      const result = await db.query<{ p: Progress }>(
        `select public.${name}(${placeholders}) as p`,
        args.map((a, i) =>
          name === "grantflex_submit" && i === 0 ? a : JSON.stringify(a),
        ),
      );
      return result.rows[0].p;
    };
    let p = await call("grantflex_load");
    assert.deepEqual(p.awarded, []);
    p.session = {
      level: 2,
      index: 0,
      stage: "learn",
      selection: "",
      checked: null,
      earned: 999,
    };
    await assert.rejects(
      call("grantflex_save", [learningState(p)]),
      /previous level/,
    );
    p = {
      ...freshProgress(),
      started: true,
      session: {
        level: 0,
        index: 0,
        stage: "play",
        selection: "",
        checked: null,
        earned: 999,
      },
    };
    p = await call("grantflex_submit", ["l1", "wrong", learningState(p)]);
    assert.equal(p.awarded.length, 0);
    assert.equal(p.session?.checked, "incorrect");
    p = await call("grantflex_submit", ["l1", "bilateral", learningState(p)]);
    assert.equal(p.awarded.length, 1);
    assert.equal(p.session?.earned, 20);
    p = await call("grantflex_submit", ["l1", "bilateral", learningState(p)]);
    assert.equal(p.awarded.length, 1);
    assert.equal(p.session?.earned, 20);
    await assert.rejects(
      call("grantflex_complete", [learningState(p)]),
      /five exercises/,
    );
    await assert.rejects(
      db.query(
        "insert into public.grantflex_exercise_completions(user_id,question_id) values($1,$2)",
        [alice, "l5"],
      ),
      /permission denied/,
    );
    for (let li = 0; li < 3; li++) {
      p.session = {
        level: li,
        index: 0,
        stage: "learn",
        selection: "",
        checked: null,
        earned: 0,
      };
      p = await call("grantflex_save", [learningState(p)]);
      for (const [index, q] of levels[li].questions!.entries()) {
        p.session = {
          ...p.session!,
          stage: "play",
          index,
          selection: "",
          checked: null,
        };
        // Selection is JSONB in SQL; serialize string answers as JSON strings explicitly.
        const r = await db.query<{ p: Progress }>(
          "select public.grantflex_submit($1,$2::jsonb,$3::jsonb) as p",
          [q.id, JSON.stringify(q.answer), JSON.stringify(learningState(p))],
        );
        p = r.rows[0].p;
      }
      if (li === 1) {
        await assert.rejects(
          call("grantflex_complete", [learningState(p)]),
          /checklist/,
        );
        p.readiness = Object.fromEntries(
          readinessItems.map((i) => [i.id, "building"]),
        );
        p.note = "A saved action";
        p.session!.stage = "prove";
      }
      p = await call("grantflex_complete", [learningState(p)]);
      assert.equal(p.completed.length, li + 1);
    }
    assert.equal(p.awarded.length * 20, 300);
    p = await call("grantflex_load");
    assert.equal(p.note, "A saved action");
    assert.equal(p.completed.length, 3);
    // Replay earns no additional XP and maintains server-controlled visit totals.
    p.session = {
      level: 0,
      index: 0,
      stage: "learn",
      selection: "",
      checked: null,
      earned: 999,
    };
    p = await call("grantflex_save", [learningState(p)]);
    p.session!.stage = "play";
    const r = await db.query<{ p: Progress }>(
      "select public.grantflex_submit($1,$2::jsonb,$3::jsonb) as p",
      ["l1", JSON.stringify("bilateral"), JSON.stringify(learningState(p))],
    );
    assert.equal(r.rows[0].p.session?.earned, 0);
    assert.equal(r.rows[0].p.awarded.length, 15);
    await db.query("select set_config('request.jwt.claim.sub',$1,false)", [
      bob,
    ]);
    assert.equal(
      (await db.query("select * from public.grantflex_progress")).rows.length,
      0,
    );
    assert.equal(
      (await db.query("select * from public.grantflex_exercise_completions"))
        .rows.length,
      0,
    );
    assert.equal(
      (await db.query("select * from public.grantflex_lesson_completions")).rows
        .length,
      0,
    );
    assert.equal((await call("grantflex_load")).awarded.length, 0);
    await assert.rejects(
      db.query(
        "update public.grantflex_progress set note=$1 where user_id=$2",
        ["stolen", alice],
      ),
      /permission denied/,
    );
    await db.query("select set_config('request.jwt.claim.sub','',false)");
    await assert.rejects(call("grantflex_load"), /Sign in required/);
  } finally {
    await db.close();
  }
});
