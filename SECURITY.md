# GrantFlex security review

Scope: local React/Vite prototype, dependency audit, saved-progress trust boundary, source review and production browser verification. This is a targeted review, not a penetration test or a certification.

## Dependency check

`npm audit --json` completed successfully: zero known vulnerabilities across production and development dependencies. No dependency upgrade was needed. Continue auditing when dependencies change.

## Findings fixed

- Saved JSON was previously passed through to the UI after partial checks. Array-shaped or arbitrary nested records, duplicate completed levels, unchecked note lengths and contradictory session stages could be restored. Saved data is now reconstructed from allowlisted fields with a 50,000-character input limit and 1,000-character note limit. Unknown readiness entries and question IDs are removed, values and selections are validated, saved completions are sequential and unique, and inconsistent sessions are discarded. Invalid feedback cannot restore a correct state without a correct answer and award record.
- Null matching selections could throw during answer validation. Both validation functions now reject non-record input safely.
- Invalid negative lesson indices could dereference an undefined level. Unlock checks now require a valid integer in the playable range.

## Defence in depth added

Production HTML includes a CSP for local scripts, fonts and images, network connections restricted to the configured Supabase origin, no object embedding, no base URL changes and no form submissions. Preview responses add anti-framing, MIME-sniffing, referrer and device-permission headers. A static-host `_headers` file is generated during the build, with deployment caveats in README. The development server uses loopback, no CORS and a project-specific file allowlist. Do not expose the development server publicly.

User-authored notes continue to be rendered as React text; no raw HTML rendering, eval, application fetch calls or embedded credentials were found in the reviewed source. Bundled dependencies are covered by npm's advisory check rather than a manual audit of every package.

## Verification

Eight automated tests pass, including malformed storage, oversized input, invalid matching selections, inconsistent saved sessions, sequential unlocking and duplicate completion handling. TypeScript and the production build pass. The production preview rendered successfully with its CSP enabled. Browser checks covered the next-step card, desktop/mobile path, correct-answer feedback after refresh, navigation confirmation targeting and mobile home navigation. Browser console inspection returned no errors or warnings. HTTP response checks confirm the preview sends the configured headers.

## Remaining production boundary

An optional authenticated Supabase backend is implemented but must be activated by applying the migration and configuring email Auth in the user's project. Guest data remains client-editable and must not be treated as trusted account scores. Account answer checking and awards execute in database functions with explicit Auth identity checks, restricted execute grants, empty search paths, per-user row locks and unique award constraints. Direct browser writes to all account tables are revoked; RLS permits own-record reads only. Migration tests exercise all 15 questions, replay, isolation and denied writes using an isolated PostgreSQL engine with mocked Supabase Auth identity. This does not verify the remote project's configuration or email delivery.

Credentials: only the project's publishable key is used in the browser. No secret/service-role key or database password is required. Vite env files are ignored by Git. The configured project origin is used to generate the network policy at build time. Guest XP is not imported into account scores. Session saves are last-write-wins across devices; completion ledgers remain atomic. Scope the SQL migration review to the GrantFlex objects before applying it to a shared project.
