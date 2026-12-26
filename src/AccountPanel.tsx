import { useEffect, useRef, useState } from "react";
import { CheckCircle2, Eye, EyeOff, Mail, X } from "lucide-react";
import type { User } from "@supabase/supabase-js";
import { supabase } from "./lib/supabase";
import {
  authErrorMessage,
  authRedirect,
  MIN_PASSWORD_LENGTH,
  submitEmailAuth,
} from "./lib/authFlow";
type Mode = "signin" | "signup" | "reset";
export function AccountPanel({
  user,
  onClose,
  onSignOut,
  initialMode = "signin",
}: {
  user: User | null;
  onClose: () => void;
  onSignOut: () => Promise<void>;
  initialMode?: "signin" | "signup";
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef(document.activeElement as HTMLElement);
  const [mode, setMode] = useState<Mode>(initialMode),
    [email, setEmail] = useState(""),
    [password, setPassword] = useState(""),
    [confirmation, setConfirmation] = useState(""),
    [visible, setVisible] = useState(false),
    [pending, setPending] = useState(false),
    [message, setMessage] = useState(""),
    [sent, setSent] = useState(false),
    [canResend, setCanResend] = useState(false);
  useEffect(() => {
    dialog.current?.showModal();
    return () => trigger.current?.focus();
  }, []);
  function switchMode(next: Mode) {
    setMode(next);
    setPassword("");
    setConfirmation("");
    setMessage("");
    setSent(false);
    setCanResend(false);
    setVisible(false);
  }
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!supabase || pending) return;
    if (mode === "signup" && password !== confirmation) {
      setMessage("The passwords do not match. Please enter them again.");
      return;
    }
    setPending(true);
    setMessage("");
    setCanResend(false);
    try {
      const result = await submitEmailAuth(
        supabase.auth,
        mode,
        email,
        password,
        window.location.origin,
      );
      setPassword("");
      setConfirmation("");
      if (result.confirmationRequired || result.resetSent) setSent(true);
      else onClose();
    } catch (error) {
      setCanResend(
        typeof error === "object" &&
          error !== null &&
          "code" in error &&
          error.code === "email_not_confirmed",
      );
      setMessage(authErrorMessage(error, mode));
    } finally {
      setPending(false);
    }
  }
  async function google() {
    if (!supabase || pending) return;
    setPending(true);
    setMessage("");
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: { redirectTo: authRedirect(window.location.origin) },
      });
      if (error) throw error;
    } catch (error) {
      setMessage(authErrorMessage(error, "google"));
    } finally {
      setPending(false);
    }
  }
  async function resend() {
    if (!supabase || pending) return;
    setPending(true);
    try {
      const { error } = await supabase.auth.resend({
        type: "signup",
        email: email.trim(),
        options: { emailRedirectTo: authRedirect(window.location.origin) },
      });
      if (error) throw error;
      setMessage(
        "If this address has an unconfirmed account, a new confirmation email is on its way. Open it in this browser.",
      );
      setCanResend(false);
    } catch (error) {
      setMessage(authErrorMessage(error, "resend"));
    } finally {
      setPending(false);
    }
  }
  return (
    <dialog
      className="account-dialog"
      ref={dialog}
      aria-labelledby="account-title"
      onCancel={(e) => {
        if (pending) e.preventDefault();
        else onClose();
      }}
    >
      <button
        className="icon-button modal-close"
        aria-label="Close account"
        disabled={pending}
        onClick={onClose}
      >
        <X size={20} />
      </button>
      <span className="eyebrow account-brand">GRANTFLEX · BY BEYONDAID</span>
      <h2 id="account-title">
        {user
          ? "Your learning account"
          : sent
            ? "Check your inbox."
            : mode === "signup"
              ? "Your next chapter starts here."
              : mode === "reset"
                ? "Let’s get you back in."
                : "Welcome back."}
      </h2>
      {user ? (
        <>
          <p className="account-email">
            Signed in as <strong>{user.email}</strong>
          </p>
          <p>
            Your learning progress belongs to your account. You can pick it up
            on another device after signing in there.
          </p>
          <button
            className="button secondary"
            disabled={pending}
            onClick={async () => {
              setPending(true);
              try {
                await onSignOut();
                onClose();
              } catch {
                setMessage(
                  "Sign-out could not finish. Check your connection and retry.",
                );
              } finally {
                setPending(false);
              }
            }}
          >
            {pending ? "Saving…" : "Save and sign out"}
          </button>
        </>
      ) : sent ? (
        <div className="confirmation-panel">
          <span className="confirmation-icon">
            <Mail size={28} />
          </span>
          <p>
            {mode === "reset"
              ? "If this address has an account, a password-reset link is on its way."
              : "Welcome to GrantFlex! To finish your registration, confirm your email using the link sent to:"}
          </p>
          <strong className="account-email">{email}</strong>
          <p>
            Open the link in this browser at the same address where you
            registered. Check your spam folder too.
          </p>
          <p className="account-help">
            {mode === "reset"
              ? "Existing email-link users can use this to create a password."
              : "Already registered? You can sign in with your existing account."}
          </p>
          <button
            className="button secondary"
            onClick={() => switchMode("signin")}
          >
            Go to sign in
          </button>
          <button className="text-button" onClick={() => switchMode(mode)}>
            Use another email
          </button>
        </div>
      ) : (
        <>
          {mode !== "reset" && (
            <div className="auth-tabs" aria-label="Account access">
              <button
                type="button"
                aria-pressed={mode === "signin"}
                disabled={pending}
                onClick={() => switchMode("signin")}
              >
                Sign in
              </button>
              <button
                type="button"
                aria-pressed={mode === "signup"}
                disabled={pending}
                onClick={() => switchMode("signup")}
              >
                Sign up
              </button>
            </div>
          )}
          <p>
            {mode === "signup"
              ? "Create an account to save your grant-writing practice and learn at your own pace."
              : mode === "reset"
                ? "Enter your email and we’ll send instructions to choose a new password."
                : "Sign in to continue your learning journey."}
          </p>
          {supabase ? (
            <>
              {mode !== "reset" && (
                <>
                  <button
                    type="button"
                    className="google-button"
                    disabled={pending}
                    onClick={google}
                  >
                    Continue with Google
                  </button>
                  <div className="auth-divider">
                    <span />
                    or use your email
                    <span />
                  </div>
                </>
              )}
              <form onSubmit={submit}>
                <label className="note-label" htmlFor="account-email">
                  Email address
                </label>
                <input
                  className="account-input"
                  id="account-email"
                  type="email"
                  autoComplete="email"
                  maxLength={254}
                  required
                  disabled={pending}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
                {mode !== "reset" && (
                  <>
                    <label className="note-label" htmlFor="account-password">
                      Password
                    </label>
                    <div className="password-field">
                      <input
                        className="account-input"
                        id="account-password"
                        type={visible ? "text" : "password"}
                        autoComplete={
                          mode === "signup"
                            ? "new-password"
                            : "current-password"
                        }
                        required
                        minLength={
                          mode === "signup" ? MIN_PASSWORD_LENGTH : undefined
                        }
                        maxLength={128}
                        disabled={pending}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        aria-describedby={
                          mode === "signup" ? "password-hint" : undefined
                        }
                      />
                      <button
                        type="button"
                        disabled={pending}
                        aria-label={visible ? "Hide password" : "Show password"}
                        onClick={() => setVisible(!visible)}
                      >
                        {visible ? <EyeOff size={18} /> : <Eye size={18} />}
                      </button>
                    </div>
                    {mode === "signup" && (
                      <>
                        <p id="password-hint" className="account-help">
                          Use at least {MIN_PASSWORD_LENGTH} characters.
                        </p>
                        <label className="note-label" htmlFor="account-confirm">
                          Confirm password
                        </label>
                        <input
                          className="account-input"
                          id="account-confirm"
                          type={visible ? "text" : "password"}
                          autoComplete="new-password"
                          required
                          minLength={MIN_PASSWORD_LENGTH}
                          maxLength={128}
                          disabled={pending}
                          value={confirmation}
                          onChange={(e) => setConfirmation(e.target.value)}
                        />
                      </>
                    )}
                    {mode === "signin" && (
                      <button
                        className="text-button forgot-password"
                        type="button"
                        disabled={pending}
                        onClick={() => switchMode("reset")}
                      >
                        Forgot your password?
                      </button>
                    )}
                  </>
                )}
                <button
                  className="button auth-submit"
                  disabled={pending}
                  type="submit"
                >
                  {pending
                    ? "Please wait…"
                    : mode === "signup"
                      ? "Create my account"
                      : mode === "reset"
                        ? "Send reset link"
                        : "Sign in"}
                </button>
              </form>
              {mode === "signup" && (
                <p className="account-help">
                  <CheckCircle2 size={14} />
                  We’ll send a confirmation email before you can sign in. Google
                  verifies its own accounts.
                </p>
              )}
              {mode === "reset" && (
                <button
                  className="text-button"
                  disabled={pending}
                  onClick={() => switchMode("signin")}
                >
                  Back to sign in
                </button>
              )}
              <p className="account-help">
                Guest practice stays separate. Account XP is earned through
                server-checked exercises.
              </p>
            </>
          ) : (
            <p>
              Account access is not configured yet. Guest practice is available.
            </p>
          )}
        </>
      )}
      {message && (
        <p role="alert" className="account-message">
          {message}
        </p>
      )}
      {canResend && (
        <button className="text-button" disabled={pending} onClick={resend}>
          Resend confirmation email
        </button>
      )}
    </dialog>
  );
}
