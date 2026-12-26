import type { Session } from "@supabase/supabase-js";
export const AUTH_CALLBACK_PATH = "/auth/callback";
export const MIN_PASSWORD_LENGTH = 12;
export function authRedirect(origin: string) {
  return new URL(AUTH_CALLBACK_PATH, origin).href;
}
export function authErrorMessage(
  error: unknown,
  mode: "signin" | "signup" | "google" | "reset" | "resend",
) {
  const code =
    typeof error === "object" && error !== null && "code" in error
      ? String(error.code)
      : "";
  if (code === "email_not_confirmed")
    return "Please confirm your email before signing in. You can request a new confirmation email below.";
  if (
    code === "over_email_send_rate_limit" ||
    code === "over_request_rate_limit"
  )
    return "Too many requests. Please wait a little before trying again.";
  if (code === "weak_password")
    return "Choose a stronger password with at least 12 characters.";
  if (mode === "google")
    return "Google sign-in could not start. It may not be enabled for this project yet. Please use email or try again later.";
  if (mode === "signin")
    return "We couldn’t sign you in. Check your email and password, or confirm your email first.";
  if (mode === "signup")
    return "We couldn’t create the account. Check your details, or try signing in if you already registered.";
  return "The email could not be sent. Check your connection and try again later.";
}
export type SessionClient = {
  getSession: () => Promise<{
    data: { session: Session | null };
    error: unknown;
  }>;
  exchangeCodeForSession: (
    code: string,
  ) => Promise<{ data: { session: Session | null }; error: unknown }>;
};
export async function restoreAuth(
  client: SessionClient,
  url: URL,
): Promise<{
  session: Session | null;
  message: string | null;
  callback: boolean;
}> {
  const callback =
    url.pathname === AUTH_CALLBACK_PATH ||
    url.searchParams.has("code") ||
    url.searchParams.has("error");
  if (url.searchParams.has("error") || url.hash.includes("error="))
    return {
      session: null,
      message:
        "This confirmation or sign-in link is invalid or expired. Request a fresh link, or sign in with your email and password.",
      callback: true,
    };
  const code = url.searchParams.get("code");
  if (code) {
    const { data, error } = await client.exchangeCodeForSession(code);
    if (error || !data.session)
      return {
        session: null,
        message:
          "We couldn’t finish signing you in from this link. Open a fresh link in the same browser and at the same address where you registered, or sign in with your email and password.",
        callback: true,
      };
    return { session: data.session, message: null, callback: true };
  }
  const { data, error } = await client.getSession();
  return {
    session: data.session,
    message: error
      ? "Your account session could not be restored. Please sign in again."
      : callback && !data.session
        ? "Your email may be confirmed, but no session was opened. Please sign in to continue."
        : null,
    callback,
  };
}

export type EmailMode = "signin" | "signup" | "reset";
type AuthResult = {
  data?: { session?: Session | null } | null;
  error: unknown;
};
export type EmailAuthClient = {
  signInWithPassword: (credentials: {
    email: string;
    password: string;
  }) => Promise<AuthResult>;
  signUp: (credentials: {
    email: string;
    password: string;
    options: { emailRedirectTo: string };
  }) => Promise<AuthResult>;
  resetPasswordForEmail: (
    email: string,
    options: { redirectTo: string },
  ) => Promise<AuthResult>;
};
export async function submitEmailAuth(
  client: EmailAuthClient,
  mode: EmailMode,
  email: string,
  password: string,
  origin: string,
) {
  const redirect = authRedirect(origin);
  const result =
    mode === "signin"
      ? await client.signInWithPassword({ email: email.trim(), password })
      : mode === "signup"
        ? await client.signUp({
            email: email.trim(),
            password,
            options: { emailRedirectTo: redirect },
          })
        : await client.resetPasswordForEmail(email.trim(), {
            redirectTo: redirect,
          });
  if (result.error) throw result.error;
  return {
    confirmationRequired: mode === "signup" && !result.data?.session,
    resetSent: mode === "reset",
  };
}
