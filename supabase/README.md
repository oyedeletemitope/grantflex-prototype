# Connect GrantFlex to Supabase

The application code is ready for cloud sign-in and progress. These project settings and the migration must be applied to your own Supabase project before live account progress works. Nothing here automatically modifies your remote database.

## 1. Apply the database migration

In your Supabase project, open **SQL Editor → New query**. Open `supabase/migrations/001_grantflex.sql` in the GrantFlex folder, copy the entire contents, paste into SQL Editor and click **Run**.

This transaction creates three GrantFlex tables in the public schema, a private question-answer table, access policies and four callable functions. It does not modify unrelated tables. It can be rerun for this initial setup. Future curriculum changes should use a new versioned migration rather than silently changing live scoring criteria.

Tables:

- `grantflex_progress`: learner's active session, checklist and action note.
- `grantflex_exercise_completions`: unique learner/question/version records; each earns 20 XP.
- `grantflex_lesson_completions`: unique learner/level/version records.
- `grantflex_private.questions`: curriculum v1 answer definitions; no browser table access.

Functions:

- `grantflex_load`: fetch the authenticated learner's progress.
- `grantflex_save`: save only learning state; ignore any client award/completion claims.
- `grantflex_submit`: validate the active exercise and answer, and award once in a transaction.
- `grantflex_complete`: enforce all five exercises, the previous level and the readiness checklist where applicable.

Ensure the project's **Data API** is enabled and the `public` schema is exposed. Never expose the `grantflex_private` schema. If an administrator has customized schema/function privileges, review these against the migration before deployment.

## 2. Configure registration, email and Google

The app now uses separate email/password sign-up and sign-in, plus a Google OAuth option. Follow [AUTH-SETUP.md](AUTH-SETUP.md) to enable email confirmation, add the `/auth/callback` redirect URLs, paste the branded email templates and configure Google. Existing accounts created by the earlier email-link flow can add a password through Forgot your password.

## 3. Confirm local environment and restart

The project root `.env.local` contains:

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_your_key
```

Use the actual project values. This file is ignored by Git. Vite's `VITE_` variables are visible to browsers: never put a secret key, database password or service-role key there. Keep the committed `.env.example` as placeholders.

Restart `npm run dev` after changing the environment file. Open the printed local URL. Select **Sign up** to register with email/password, then confirm through the email. Existing users select **Sign in** and enter their password. After successful account access the app shows an introduction; the learner chooses when to start. The top status bar shows whether account progress has loaded, is saving, is saved or needs retry.

## 4. Verify the live connection

- Finish an exercise while signed in; confirm it awards 20 XP.
- Refresh and confirm the answer, XP and active question restore.
- Replay: XP must not increase for the same exercise.
- Complete level one and confirm level two unlocks.
- On another browser/device, sign into the same account and refresh to load its latest saved session.
- Use a separate second account and confirm it has its own progress.
- Simulate a failed request: errors must remain visible and cloud scoring must not fall back to local awards.

Guest practice remains separate in local storage and is restored when signing out. Existing guest XP is deliberately not promoted to trusted cloud XP. Guest demo reset affects only the guest record. Cloud accounts do not offer a reset/delete action in this version.

Already-open devices do not receive live subscriptions; refresh to fetch the latest account state. Active session and note saves use last-write-wins across devices; exercise and lesson completion ledgers are unique and atomic. Do not simultaneously edit the same action note from multiple devices.

## Security and test scope

All three public tables use Row Level Security with own-record read policies. Browser roles have no direct insert/update/delete privileges; authenticated functions derive ownership from `auth.uid()`, validate inputs and perform controlled writes. Database functions have an empty search path and no anonymous execution. Row locking and unique completion constraints prevent duplicate awards under concurrent requests.

The CSP is generated at build time for exactly the configured Supabase origin, with no wildcard connections. `dist/_headers` is generated from the same policy. Hosts that ignore `_headers` require equivalent header configuration. Rebuild after changing project URL and configure environment variables on the hosting platform too.

Automated tests use an isolated in-memory PostgreSQL engine (PGlite) with mock Supabase Auth identity to run the actual migration, exercise all 15 server answers, test replay, progression and account isolation. This validates database logic, not the live project's Auth settings, email delivery or deployed API. Real email sign-in and cross-device account tests remain to be performed after project setup.

Reference: https://supabase.com/docs/guides/database/functions and https://supabase.com/docs/reference/javascript/auth-signinwithotp.
