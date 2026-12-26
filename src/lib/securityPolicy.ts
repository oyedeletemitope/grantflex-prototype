export function supabaseOrigin(value: string | undefined): string | null {
  try {
    const u = new URL(value || "");
    return u.protocol === "https:" &&
      u.hostname.endsWith(".supabase.co") &&
      !u.username &&
      !u.password &&
      !u.port &&
      !u.search &&
      !u.hash
      ? u.origin
      : null;
  } catch {
    return null;
  }
}
export function contentSecurityPolicy(url: string | undefined) {
  const origin = supabaseOrigin(url);
  return `default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src ${origin || "'none'"}; object-src 'none'; base-uri 'none'; form-action 'none'`;
}
