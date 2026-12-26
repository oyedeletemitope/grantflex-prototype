import { test } from "node:test";
import assert from "node:assert/strict";
import {
  authRedirect,
  restoreAuth,
  submitEmailAuth,
  authErrorMessage,
} from "../src/lib/authFlow";
import type { EmailAuthClient, SessionClient } from "../src/lib/authFlow";
import type { Session } from "@supabase/supabase-js";
const session = { user: { id: "learner" } } as Session;
test("Confirmation callback explicitly exchanges code instead of restoring a stale guest session", async () => {
  let calls: string[] = [];
  const client: SessionClient = {
    getSession: async () => {
      calls.push("restore");
      return { data: { session: null }, error: null };
    },
    exchangeCodeForSession: async (code) => {
      calls.push(code);
      return { data: { session }, error: null };
    },
  };
  const result = await restoreAuth(
    client,
    new URL("http://127.0.0.1:5173/auth/callback?code=test-code"),
  );
  assert.equal(result.session, session);
  assert.equal(result.callback, true);
  assert.deepEqual(calls, ["test-code"]);
});
test("Failed confirmation is explicit, never reported as a successful guest sign-in", async () => {
  const client: SessionClient = {
    getSession: async () => ({ data: { session: null }, error: null }),
    exchangeCodeForSession: async () => ({
      data: { session: null },
      error: new Error("expired"),
    }),
  };
  const failed = await restoreAuth(
    client,
    new URL("http://127.0.0.1:5173/auth/callback?code=expired"),
  );
  assert.equal(failed.session, null);
  assert.match(failed.message!, /same browser/);
  const error = await restoreAuth(
    client,
    new URL(
      "http://127.0.0.1:5173/auth/callback?error=access_denied&error_description=private",
    ),
  );
  assert.match(error.message!, /invalid or expired/);
  assert.ok(!error.message?.includes("private"));
  const noSession = await restoreAuth(
    client,
    new URL("http://127.0.0.1:5173/auth/callback"),
  );
  assert.match(noSession.message!, /sign in to continue/);
});
test("Email sign-in does not create users; registration requests confirmation at a fixed local callback", async () => {
  const calls: { method: string; args: unknown }[] = [];
  const client: EmailAuthClient = {
    signInWithPassword: async (args) => {
      calls.push({ method: "signin", args });
      return { data: { session }, error: null };
    },
    signUp: async (args) => {
      calls.push({ method: "signup", args });
      return { data: { session: null }, error: null };
    },
    resetPasswordForEmail: async (email, options) => {
      calls.push({ method: "reset", args: { email, options } });
      return { error: null };
    },
  };
  const signin = await submitEmailAuth(
    client,
    "signin",
    " user@example.com ",
    "test-password",
    "http://127.0.0.1:5173",
  );
  assert.equal(signin.confirmationRequired, false);
  assert.equal(calls.length, 1);
  assert.equal(calls[0].method, "signin");
  const signup = await submitEmailAuth(
    client,
    "signup",
    "user@example.com",
    "test-password",
    "http://127.0.0.1:5173",
  );
  assert.equal(signup.confirmationRequired, true);
  assert.equal(calls[1].method, "signup");
  assert.deepEqual(calls[1].args, {
    email: "user@example.com",
    password: "test-password",
    options: { emailRedirectTo: "http://127.0.0.1:5173/auth/callback" },
  });
  const reset = await submitEmailAuth(
    client,
    "reset",
    "user@example.com",
    "",
    "http://localhost:5173",
  );
  assert.equal(reset.resetSent, true);
  assert.equal(
    authRedirect("http://localhost:5173"),
    "http://localhost:5173/auth/callback",
  );
});
test("Sign-in errors are useful and do not expose server details", () => {
  assert.match(
    authErrorMessage({ code: "email_not_confirmed" }, "signin"),
    /confirm your email/,
  );
  assert.ok(
    !authErrorMessage({ message: "secret internals" }, "signin").includes(
      "secret",
    ),
  );
});
