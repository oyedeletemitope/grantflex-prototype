import { useEffect, useMemo, useState } from "react";
import type { Session, User } from "@supabase/supabase-js";
import { supabase } from "./lib/supabase";
import { restoreAuth } from "./lib/authFlow";
import { SupabaseProgressRepository } from "./lib/cloudProgress";
import type { CloudProgressRepository } from "./lib/cloudProgress";
import { PasswordRecovery } from "./PasswordRecovery";

// A confirmation code is single-use. React StrictMode must not exchange it twice.
let boot: ReturnType<typeof restoreAuth> | null = null;
function initializeAuth() {
  if (!boot && supabase) {
    const currentUrl = new URL(window.location.href);
    boot = restoreAuth(supabase.auth, currentUrl).finally(() => {
      if (
        currentUrl.searchParams.has("code") ||
        currentUrl.pathname === "/auth/callback" ||
        currentUrl.searchParams.has("error")
      )
        window.history.replaceState(null, "", "/");
    });
  }
  return boot;
}
export function AuthShell({
  children,
}: {
  children: (
    user: User | null,
    cloud: CloudProgressRepository | null,
  ) => React.ReactNode;
}) {
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(!supabase);
  const [message, setMessage] = useState<string | null>(null);
  const [recovery, setRecovery] = useState(false);
  useEffect(() => {
    if (!supabase) return;
    let active = true;
    let initialized = false;
    let changed = false;
    let latest: Session | null = null;
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      // Never await API calls inside this callback. Initial restoration cannot
      // overwrite a newer SIGNED_IN/SIGNED_OUT event with a stale null session.
      if (event === "INITIAL_SESSION") return;
      changed = true;
      latest = session;
      if (event === "PASSWORD_RECOVERY" && active) setRecovery(true);
      if (active && initialized) {
        setUser(session?.user ?? null);
        setMessage(null);
        if (event === "SIGNED_OUT") setRecovery(false);
      }
    });
    initializeAuth()
      ?.then((result) => {
        if (active) {
          initialized = true;
          setUser((changed ? latest : result.session)?.user ?? null);
          setMessage(result.message);
          setReady(true);
        }
      })
      .catch(() => {
        if (active) {
          initialized = true;
          setMessage("We couldn’t restore your account. Please sign in again.");
          setReady(true);
        }
      });
    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);
  const cloud = useMemo(
    () =>
      user && supabase
        ? new SupabaseProgressRepository({
            rpc: (name, args) => supabase!.rpc(name, args),
          })
        : null,
    [user?.id],
  );
  if (!ready)
    return (
      <div className="auth-loading" role="status">
        <span className="eyebrow">GRANTFLEX</span>
        <h1>Getting your account ready…</h1>
        <p>Please wait while we finish signing you in.</p>
      </div>
    );
  if (recovery && user)
    return <PasswordRecovery onComplete={() => setRecovery(false)} />;
  return (
    <>
      {message && (
        <div className="cloud-banner cloud-error" role="alert">
          <span>{message}</span>
          <button className="text-button" onClick={() => setMessage(null)}>
            Dismiss
          </button>
        </div>
      )}
      {children(user, cloud)}
    </>
  );
}
