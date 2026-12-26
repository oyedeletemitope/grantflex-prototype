# GrantFlex

A browser-game prototype for BeyondAid Impact Consulting. Built with React, TypeScript and Vite. Guest access plus optional Supabase email/password or Google sign-in and cloud progress. No paid services are required by the code. The existing animation project is separate and unchanged.

## Run locally

Requires Node.js 22.13+ and npm.

```sh
npm ci
npm run dev -- --port 5173
```

Open http://127.0.0.1:5173. For production: `npm run build`, then `npm run preview`. Deploy the generated `dist/` folder to any static host. Fonts and graphics are local. Guest practice works locally; account sign-in and progress use your configured Supabase project.

## Experience

- Welcome, ten-level learning path, concise lessons, 15 exercises, answer explanations, results and progress.
- Funding Landscape, Grant Readiness Lab and Donor Detective unlock sequentially. The other seven curriculum levels are coming soon.
- Single-choice decisions, mandatory eligibility checks and matching with labelled native select controls.
- Grant Readiness Lab includes a five-area guided learning self-assessment with optional action notes and transparent suggested next steps. It must be answered to complete that level, but responses are never judged as right or wrong.
- Resume unfinished exercises, retry incorrect answers, replay completed lessons and reset local progress with confirmation.

## Source guide

- `src/curriculum.ts`: editable typed lesson data, questions, options, correct answers, explanations, fictional donor profiles and readiness prompts.
- `src/progress.ts`: persistence interface, local-storage adapter, scoring and progression functions.
- `src/main.tsx`: screens, navigation and reusable UI components.
- `src/styles.css`: design tokens, responsive layouts, keyboard focus and reduced-motion support.
- `tests/`: curriculum integrity, local scoring and parser checks, cloud adapter checks and database integration tests using an isolated PostgreSQL engine.

## Scoring and progression

Each of the 15 exercises awards 20 XP on its first correct completion, for a maximum of 300 XP. Wrong answers award zero. There are no time bonuses, penalties, lives or fabricated streaks. A per-question award ledger prevents duplicate XP from repeated checks, refreshes and replays. Results show XP earned during the current visit to a lesson; path/progress totals show cumulative XP. After five correct exercise answers, a learner can complete the level. The readiness level additionally requires a response for every checklist area. Any honest checklist response is valid and awards no XP.

Matching answers are checked together; all pairs must be correct. Incorrect feedback invites another attempt without revealing all matches. The short lesson and scenario supply the information needed. Donor B is the best fit on the supplied criteria; Donor A fails thematic fit, and Donor C's registration-age rule is unmet. No donor duration restriction was supplied or invented.

## Persistence and future Supabase integration

`ProgressRepository` defines `load`, `save` and `reset`; `LocalProgressRepository` uses the key `grantflex.progress.v1`. It saves the active stage, exercise index, selection, feedback state, award ledger, completed levels, readiness responses and action note. Malformed or incompatible saved data falls back safely. A visible message reports browser storage failures. Exit uses a confirmation dialog; unfinished work also registers a browser unload warning.

Supabase is now wired through `src/lib/cloudProgress.ts`, with registration and sign-in in `src/AccountPanel.tsx` and Auth lifecycle handling in `src/AuthShell.tsx`. Account writes are asynchronous, serialized and retriable. Guest storage and account storage stay separate; local guest XP is never promoted to trusted account XP. Account answers and completion are checked by database functions, with unique award constraints and ownership policies. Apply `supabase/migrations/001_grantflex.sql` and configure Auth before using cloud storage. See [Supabase setup](supabase/README.md) for the exact dashboard steps and live verification checklist.

## Brand and font licences

Base colours: Bright Indigo `#0033FF`, Deep Navy `#01033E`, Electric Green `#21EE55`, White Smoke `#F5F5F5`, Pitch Black `#0D090A`. Tonal surfaces and restrained green accents support the hierarchy. GrantFlex has an original text wordmark and original flat SVG illustration. A subtle concentric pattern references BeyondAid's guidelines; the official logo is not reconstructed. BeyondAid is credited in text.

Both requested typefaces are bundled unmodified, with their SIL Open Font License 1.1 notices in `public/fonts/`. No font substitution was necessary. System Arial/sans-serif remains the fallback during loading or failure.

- Raleway: https://github.com/google/fonts/tree/main/ofl/raleway — `Raleway[wght].ttf`, copyright The Raleway Project Authors. Licence verified at https://github.com/google/fonts/blob/main/ofl/raleway/OFL.txt.
- Aspekta: https://github.com/ivodolenc/aspekta — `packages/fonts/variable/AspektaVF.woff2`, copyright Ivo Dolenc. Licence verified at https://github.com/ivodolenc/aspekta/blob/main/LICENSE.txt.
- Lucide icons: the `lucide-react` package, ISC licensed; see its package licence.

## Content and prototype limitations

All scenarios, donors and opportunities are fictional. Sample content is pending BeyondAid's curriculum review. The concept PDF informed the curriculum; the pasted user request governs scope. Before real training use, a BeyondAid subject-matter reviewer should approve the sample content. Eligibility requirements remain separate from technical quality. Scores measure completed learning practice, never a prediction of funding success. Free-text writing and organisational documents are not automatically assessed or verified.

Only three levels are playable. Optional account sign-in and cross-device progress require the supplied Supabase migration and Auth configuration. Guest progress is browser-local. Account state uses last-write-wins saves across open devices; refresh to fetch another device’s latest state. Payments, subscriptions, AI scoring, multiplayer and organisation dashboards are not included. Do not enter sensitive organisational information into the optional action note.

## Checks

```sh
npm test
npm run build
```

See `QA.md` for the actual verification record and known limits.

## Security hardening

The current dependency audit reports zero known npm vulnerabilities. This is an advisory check, not a guarantee that the app has no vulnerabilities.

Browser progress is treated as untrusted input: `parseProgress` reconstructs an allowlisted record, limits stored input and note lengths, validates selections and checklist values, enforces sequential saved completion, and discards invalid sessions or feedback. This prevents malformed saved data from crashing the interface or restoring impossible states. It does not make client-side XP authoritative; a learner can still edit a coherent local record. Use server-side scoring and ownership checks before certificates, paid access or real learner accounts.

`vite.config.ts` restricts the development server to loopback by default, disables cross-origin resource sharing, and narrows file serving to the GrantFlex project. Production builds include a Content Security Policy that restricts scripts and fonts to local assets, limits network connections to the configured Supabase origin, disables plugins and form submission, and disallows base URL changes. Inline styles remain permitted for React progress-bar widths. The production preview also sends anti-framing, MIME-sniffing, referrer and device-permission headers.

`dist/_headers` is generated at build time from the same policy for static hosts that support that format, such as Cloudflare Pages and Netlify. Other hosts must configure equivalent headers themselves; in particular, `frame-ancestors` requires an HTTP header. Use HTTPS at deployment and rebuild after changing the project URL. No remote database migration or hosting deployment has been performed automatically.

## Registration and onboarding

Email/password sign-up is separate from existing-user sign-in. Registration requests an email confirmation; sign-in never creates a user. Google OAuth and password recovery are also wired. Confirmation codes are exchanged once through an explicit `/auth/callback` handler; failures show an actionable message instead of silently entering guest mode. The welcome/instructions screen is shown before learners choose to start or resume a mission.

Remote Auth settings and branded emails need configuration in Supabase. See [Auth setup](supabase/AUTH-SETUP.md) and the ready-to-paste HTML files in `supabase/email-templates/`. The generic emails will remain until those templates are saved in the Supabase dashboard. Google requires OAuth credentials configured there. No new database migration is needed for these Auth UI changes.
