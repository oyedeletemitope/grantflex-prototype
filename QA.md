# GrantFlex verification

Verified on 10 December 2026. Browser inspection used the Codex in-app browser at 1440 × 960 and 390 × 844. Test progress was reset afterwards so the preview opens with a fresh guest experience.

## Complete welcome-to-completion flow

Passed: Welcome → learning path → Funding Landscape lesson → all five exercises → results → Grant Readiness Lab → all five exercises → Prove checklist → summary → Donor Detective → all five exercises → results → learning path. Final total: 300 XP, 15 exercises and three completed levels.

## Correct and incorrect answer behaviour

Passed: Check answer is disabled before selecting an answer. An incorrect single-choice answer produced explanatory feedback and zero XP. Correct answers produced a success icon, explicit text and the correct explanation. The fictional donor comparison explicitly identifies B as the best fit and explains A's thematic mismatch and C's unmet registration rule.

## Retry and replay

Passed: Incorrect answers enabled Try again, then accepted a corrected response. Matching answers were also deliberately submitted incorrectly, gave correction feedback and were successfully retried. Replay restarted Funding Landscape from its lesson introduction.

## No duplicate XP

Passed: Re-answering the first Funding Landscape question on replay left total XP at 100 and current-visit XP at zero. Unit tests also verify repeated correct submissions and replay do not award twice. Maximum XP after all 15 unique questions was 300.

## Saved progress after refresh

Passed: Pausing an unfinished exercise and refreshing restored its exercise index and selected answer. Refreshing the readiness checklist restored five responses and the optional action note. The readiness summary reported three areas in place, one needing work and one uncertain, with next steps for the two gaps. This was visibly based on self-report, with no writing assessment.

## Level unlocking

Passed: Initially, only Funding Landscape was playable. Its completion enabled Grant Readiness Lab; completing the readiness exercises and checklist enabled Donor Detective. Seven later levels remained Coming soon. Unit tests separately verify these gates and the checklist completion requirement.

## Reset behaviour

Passed: Reset opened an explicit confirmation dialog. Escape cancelled the dialog and returned focus to its trigger without clearing the 300 XP record. Confirming Reset all progress returned to Welcome with zero XP. Refresh retained the clean state.

## Mobile layouts

Passed: Visually inspected Welcome, learning path, donor profiles, exercises, readiness checklist and completion/summary at 390px. Donor cards and matching controls stack. The checked mobile path and summary had document scroll width equal to the 390px viewport, with no horizontal overflow. Desktop Welcome, path, lesson and results were inspected at 1440px. A missing space in the mobile Learn-by-doing heading was identified and corrected during refinement.

## Keyboard access

Passed targeted checks: A donor answer was selected with Space and submitted with Enter. Escape dismissed the native modal and restored focus to its trigger. Radio controls and matching selects are semantic native inputs with labels; focus styling, skip navigation and reduced-motion CSS are provided. This is not a full assistive-technology audit.

## Production build and relevant checks

`npm test`: five automated tests passed covering all 15 question definitions, answer integrity, scoring, repeated submission/replay, sequential gates, readiness requirements, persistence and corrupt-data recovery. `npm run build`: TypeScript check and Vite production build passed. Local preview responded HTTP 200. Browser console inspection returned no warnings or errors during the final flow.

## Limits

Content has been reviewed for consistency against the supplied request and scenario, but still requires BeyondAid's subject-matter approval. There is no cloud backend or cross-browser synchronisation. No real funding opportunities, payments or automated writing assessment are connected. Browser QA was performed in the in-app browser; Safari, Firefox and a screen reader were not separately tested.

## UI and security follow-up

The follow-up review added a responsive next-step/resume card, larger path labels and supporting text, a mobile home button, and corrected destination handling after the exit confirmation. The first exercise's correct feedback, answer and 20 XP survived a refresh through the stricter parser. Confirming exit after selecting My progress opened the requested progress screen. The new mobile path was visually inspected at 390px with scroll width equal to viewport width; desktop was checked at 1440px, also without horizontal overflow. The production build was inspected with its CSP enabled and no console warnings or errors observed.

Eight automated tests now pass, including three additional regression cases for malformed storage and inconsistent session data. The dependency audit reported zero known vulnerabilities. See SECURITY.md for findings, fixes and remaining backend requirements. The original full curriculum journey above was verified during the initial build; this follow-up used targeted browser regression checks rather than repeating all 15 questions.

## Supabase integration verification

The Supabase integration adds email-link sign-in, separate guest/account progress, a serialized asynchronous cloud adapter, visible saving/error states, server-side grading/completion functions and a build-generated CSP allowing only the configured project origin.

### Database and security checks

The actual migration was applied twice successfully in an isolated PGlite PostgreSQL engine with mocked Supabase Auth roles and two user identities. Tests graded all 15 questions, required the readiness checklist, enforced sequential unlocking, verified a 300 XP maximum and replay without additional XP, rejected direct table writes and anonymous function calls, and confirmed that the second user could not read the first user's records. These are local database tests, not a claim that the live Supabase project has been migrated.

### UI checks

The production preview displayed the new email sign-in dialog on desktop and at 390px. Escape closed the dialog and returned focus to Sign in. Existing guest progress remained available, and advancing to the matching exercise and returning to the learning path worked. Mobile document width matched the viewport. No warning/error logs were observed during these checks. No email was sent, no real user was created and no remote migration was applied.

### Build and dependency checks

All 12 tests passed. TypeScript and Vite production build passed. npm audit reported zero known vulnerabilities. The Supabase SDK is split into its own bundle. Live email delivery, authenticated API requests and cross-device sync require the user's database/Auth setup described in supabase/README.md and remain unverified.

## Registration and onboarding update

### Sign-up and sign-in

Verified separate desktop/mobile sign-up and sign-in forms, email/password fields, password confirmation and visibility control, Google option and password-recovery entry screen. Existing-user email sign-in calls `signInWithPassword`; registration uses `signUp` with the fixed application callback. Four new automated tests verify that API separation, callback exchange, expired-link handling and safe error messages. All 16 tests pass.

### Confirmation and introduction

The explicit callback exchanges PKCE codes once, guards against initial session restoration overwriting a newer Auth event and removes callback parameters after processing. A simulated failure callback was inspected in the production browser and showed an actionable error instead of pretending the user had signed in. Guest progress still existed behind the welcome/instructions screen and required an explicit Continue learning click. Authenticated progress load now always selects Welcome, with My account and a learner-selected Start now/Continue learning action. A real successful confirmation is not claimed as verified in this update.

### Layout and accessibility

Inspected desktop sign-up and 390px sign-in layouts. Long sign-up dialogs scroll within the viewport. Escape closes the dialog and restores the trigger. Mobile document width matched viewport width. No warning or error logs were observed. No real password was entered, email sent, account created or Google consent flow completed during browser QA.

### Remote setup required

The branded confirmation and reset email HTML files are supplied but not applied to the remote project. Google provider credentials, email-confirmation setting and callback allowlist must be configured using supabase/AUTH-SETUP.md. Existing passwordless users need password recovery or the configured Google option. Live confirmation, registered-user sign-in and Google OAuth remain subject to testing after those settings are applied.
