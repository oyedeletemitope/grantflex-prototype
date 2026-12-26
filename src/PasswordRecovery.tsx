import { useState } from "react";
import { supabase } from "./lib/supabase";
import { MIN_PASSWORD_LENGTH } from "./lib/authFlow";
export function PasswordRecovery({ onComplete }: { onComplete: () => void }) {
  const [password, setPassword] = useState(""),
    [confirmation, setConfirmation] = useState(""),
    [pending, setPending] = useState(false),
    [message, setMessage] = useState(""),
    [done, setDone] = useState(false);
  return (
    <main className="password-recovery">
      <span className="eyebrow">GRANTFLEX · ACCOUNT SECURITY</span>
      <h1>{done ? "Your password is updated." : "Choose a new password."}</h1>
      {done ? (
        <>
          <p>You’re ready to continue your learning journey.</p>
          <button className="button" onClick={onComplete}>
            Continue to GrantFlex
          </button>
        </>
      ) : (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            if (!supabase || pending) return;
            if (password !== confirmation) {
              setMessage("The passwords do not match.");
              return;
            }
            setPending(true);
            try {
              const { error } = await supabase.auth.updateUser({ password });
              if (error) throw error;
              setPassword("");
              setConfirmation("");
              setDone(true);
            } catch {
              setMessage(
                "Your password could not be updated. Please use a fresh recovery link and try again.",
              );
            } finally {
              setPending(false);
            }
          }}
        >
          <p>
            Use at least {MIN_PASSWORD_LENGTH} characters. Your password is
            handled securely by Supabase.
          </p>
          <label htmlFor="new-password">New password</label>
          <input
            id="new-password"
            className="account-input"
            type="password"
            minLength={MIN_PASSWORD_LENGTH}
            maxLength={128}
            autoComplete="new-password"
            value={password}
            required
            disabled={pending}
            onChange={(e) => setPassword(e.target.value)}
          />
          <label htmlFor="confirm-new-password">Confirm new password</label>
          <input
            id="confirm-new-password"
            className="account-input"
            type="password"
            minLength={MIN_PASSWORD_LENGTH}
            maxLength={128}
            autoComplete="new-password"
            required
            value={confirmation}
            disabled={pending}
            onChange={(e) => setConfirmation(e.target.value)}
          />
          <button className="button" disabled={pending}>
            {pending ? "Updating…" : "Update password"}
          </button>
          {message && <p role="alert">{message}</p>}
        </form>
      )}
    </main>
  );
}
