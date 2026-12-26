import { test } from "node:test";
import assert from "node:assert/strict";
import {
  SupabaseProgressRepository,
  learningState,
} from "../src/lib/cloudProgress";
import { freshProgress } from "../src/progress";
import { contentSecurityPolicy } from "../src/lib/securityPolicy";
test("Cloud writes exclude client award/completion claims", () => {
  const p = { ...freshProgress(), awarded: ["l1"], completed: ["landscape"] };
  const state = learningState(p);
  assert.ok(!("awarded" in state));
  assert.ok(!("completed" in state));
});
test("Cloud adapter serializes writes and recovers after failure", async () => {
  const calls: string[] = [];
  let fail = true;
  const repo = new SupabaseProgressRepository({
    rpc: async (name) => {
      calls.push(name);
      if (fail) {
        fail = false;
        return { data: null, error: { message: "missing", code: "PGRST202" } };
      }
      return { data: freshProgress(), error: null };
    },
  });
  await assert.rejects(repo.load(), /SQL migration/);
  await Promise.all([repo.save(freshProgress()), repo.load()]);
  assert.deepEqual(calls, [
    "grantflex_load",
    "grantflex_save",
    "grantflex_load",
  ]);
});
test("Production network policy permits only the configured project", () => {
  assert.ok(
    contentSecurityPolicy("https://example.supabase.co").includes(
      "connect-src https://example.supabase.co;",
    ),
  );
  assert.ok(
    contentSecurityPolicy("https://example.supabase.co.evil.com").includes(
      "connect-src 'none'",
    ),
  );
  assert.ok(
    contentSecurityPolicy("https://example.supabase.co;script-src *").includes(
      "connect-src 'none'",
    ),
  );
});
