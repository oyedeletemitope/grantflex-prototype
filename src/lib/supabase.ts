import { createClient } from "@supabase/supabase-js";
const url = import.meta.env.VITE_SUPABASE_URL?.trim();
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim();
export function validConfiguration(
  url: string | undefined,
  key: string | undefined,
) {
  try {
    const u = new URL(url || "");
    return (
      u.protocol === "https:" &&
      u.hostname.endsWith(".supabase.co") &&
      !u.username &&
      !u.password &&
      !u.search &&
      !u.hash &&
      !!key?.startsWith("sb_publishable_") &&
      !key.includes("replace_me")
    );
  } catch {
    return false;
  }
}
export const supabase = validConfiguration(url, key)
  ? createClient(url!, key!, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: false,
        flowType: "pkce",
      },
    })
  : null;
