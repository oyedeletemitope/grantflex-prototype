import { test } from "node:test";
import assert from "node:assert/strict";
import { levels, readinessItems } from "../src/curriculum";
import {
  award,
  canCheck,
  complete,
  freshProgress,
  isCorrect,
  parseProgress,
  unlocked,
  xp,
} from "../src/progress";
import type { Progress } from "../src/progress";
const start = (level = 0): Progress => ({
  ...freshProgress(),
  started: true,
  session: {
    level,
    index: 0,
    stage: "play",
    selection: "",
    checked: null,
    earned: 0,
  },
});
test("Every playable level has five answerable, uniquely identified questions", () => {
  const ids: string[] = [];
  for (const l of levels.slice(0, 3)) {
    assert.equal(l.questions?.length, 5);
    for (const q of l.questions!) {
      ids.push(q.id);
      assert.ok(q.context && q.title && q.explanation);
      assert.ok(isCorrect(q, q.answer));
      assert.ok(canCheck(q, q.answer));
      assert.ok(!canCheck(q, ""));
      if (q.type === "match") {
        assert.equal(q.pairs?.length, q.targets?.length);
        for (const [id, target] of Object.entries(q.answer)) {
          assert.ok(q.pairs?.some((p) => p.id === id));
          assert.ok(q.targets?.some((t) => t.id === target));
        }
      } else {
        assert.ok(q.options?.some((o) => o.id === q.answer));
        for (const option of q.options!.filter((o) => o.id !== q.answer)) {
          assert.ok(option.feedback);
          assert.ok(!isCorrect(q, option.id));
        }
      }
    }
  }
  assert.equal(new Set(ids).size, 15);
  assert.equal(levels.length, 10);
});
test("Wrong answers award no XP; correct submissions and replay cannot duplicate XP", () => {
  let p = start();
  const q = levels[0].questions![0];
  p = award(p, q, "wrong");
  assert.equal(xp(p), 0);
  p = award(p, q, q.answer);
  assert.equal(xp(p), 20);
  assert.equal(p.session?.earned, 20);
  p = award(p, q, q.answer);
  assert.equal(xp(p), 20);
  assert.equal(p.session?.earned, 20);
  p = { ...p, session: { ...start().session!, earned: 0 } };
  p = award(p, q, q.answer);
  assert.equal(xp(p), 20);
  assert.equal(p.session?.earned, 0);
});
test("Levels unlock in order, and readiness requires the self-assessment", () => {
  let p = start();
  assert.ok(unlocked(p, 0));
  assert.ok(!unlocked(p, 1));
  assert.ok(!unlocked(p, 3));
  assert.equal(complete(p).completed.length, 0);
  for (const q of levels[0].questions!) p = award(p, q, q.answer);
  p = complete(p);
  assert.ok(unlocked(p, 1));
  assert.ok(!unlocked(p, 2));
  p = { ...p, session: { ...start(1).session! } };
  for (const q of levels[1].questions!) p = award(p, q, q.answer);
  assert.equal(complete(p).completed.length, 1);
  p.readiness = Object.fromEntries(
    readinessItems.map((i) => [i.id, "building"]),
  );
  p = complete(p);
  assert.ok(unlocked(p, 2));
  assert.ok(!unlocked(p, 3));
  assert.equal(xp(p), 200);
});
test("Persistence preserves in-progress answers and checklist; corrupt data recovers safely", () => {
  const p = start(1);
  p.awarded = levels[0].questions!.map((q) => q.id);
  p.completed = [levels[0].id];
  p.session!.index = 2;
  p.session!.selection = "fix";
  p.readiness.finance = "building";
  p.note = "Finance lead: reconcile records";
  assert.deepEqual(parseProgress(JSON.stringify(p)), p);
  assert.deepEqual(parseProgress("garbage"), freshProgress());
  assert.deepEqual(parseProgress("{}"), freshProgress());
  const bad = { ...p, session: { ...p.session, level: 42 } };
  assert.equal(parseProgress(JSON.stringify(bad)).session, null);
});
test("Donor B fits and both disqualifying reasons are explicit", () => {
  const q = levels[2].questions![0];
  assert.equal(q.answer, "b");
  assert.ok(q.explanation.includes("wrong theme"));
  assert.ok(q.explanation.includes("five-year"));
  assert.ok(!isCorrect(q, "a"));
  assert.ok(!isCorrect(q, "c"));
});

test("Untrusted storage is bounded and strips unexpected fields", () => {
  const raw = {
    ...start(),
    extra: { html: "<script>bad()</script>" },
    note: "x".repeat(2000),
    readiness: { finance: "ready", capacity: { bad: true }, unknown: "ready" },
    awarded: ["unknown", "l1", "l1"],
    completed: ["landscape", "landscape"],
  };
  const p = parseProgress(JSON.stringify(raw));
  assert.equal(p.note.length, 1000);
  assert.deepEqual(p.readiness, { finance: "ready" });
  assert.deepEqual(p.awarded, ["l1"]);
  assert.deepEqual(p.completed, []);
  assert.ok(!("extra" in p));
  assert.deepEqual(parseProgress(" ".repeat(50_001)), freshProgress());
});
test("Malformed selections and invalid session stages cannot crash or bypass feedback", () => {
  assert.equal(isCorrect(levels[0].questions![1], null as never), false);
  assert.equal(canCheck(levels[0].questions![1], null as never), false);
  for (const session of [
    [],
    {
      level: 0,
      index: 0,
      stage: "results",
      selection: "",
      checked: null,
      earned: 0,
    },
    {
      level: 0,
      index: 0,
      stage: "prove",
      selection: "",
      checked: null,
      earned: 0,
    },
    { ...start().session, level: -1 },
    { ...start().session, index: 99 },
  ]) {
    assert.equal(
      parseProgress(JSON.stringify({ ...start(), session })).session,
      null,
    );
  }
  const p = parseProgress(
    JSON.stringify({
      ...start(),
      session: {
        ...start().session,
        selection: { bad: "value" },
        checked: "correct",
        earned: -20,
      },
    }),
  );
  assert.equal(p.session?.checked, null);
  assert.equal(p.session?.earned, 0);
  assert.equal(unlocked(start(), -1), false);
  assert.equal(unlocked(start(), NaN), false);
});
test("Saved completed levels remain unique and sequential", () => {
  const p = start();
  p.awarded = levels[0].questions!.map((q) => q.id);
  p.completed = ["landscape", "landscape", "detective"];
  assert.deepEqual(parseProgress(JSON.stringify(p)).completed, ["landscape"]);
  const locked = {
    ...start(2),
    awarded: levels[2].questions!.map((q) => q.id),
    completed: ["detective"],
  };
  const clean = parseProgress(JSON.stringify(locked));
  assert.equal(clean.session, null);
  assert.deepEqual(clean.awarded, []);
});
