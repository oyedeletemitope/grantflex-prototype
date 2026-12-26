# GrantFlex registration settings

The frontend now separates email/password sign-up from existing-user sign-in, supports Google OAuth, handles confirmation callbacks and introduces learners to GrantFlex before they choose to start a lesson. The database migration does not need changing for this update.

## 1. Email/password and confirmation

In the Supabase project's Authentication settings, enable the Email provider and keep **Confirm email** enabled. Configure a minimum password length of at least 12 characters to match the application. The server setting enforces this for clients outside the app too.

Under **URL Configuration**, keep Site URL `http://127.0.0.1:5173`. Add these exact redirect URLs for local development:

```text
http://127.0.0.1:5173/auth/callback
http://localhost:5173/auth/callback
```

Use one consistent address when testing. A confirmation started at `127.0.0.1` and opened at `localhost`, in another browser, or on another device cannot reuse that browser's PKCE verifier. The app explains this failure and allows password sign-in after email verification. Add the deployed HTTPS callback URL when publishing and make the static host serve `index.html` for `/auth/callback` (SPA fallback).

In Authentication **Email Templates**, select **Confirm signup**:

- Subject: `Welcome to GrantFlex! Confirm your email`
- Body: copy all of `supabase/email-templates/confirm-signup.html`.

Keep `{{ .ConfirmationURL }}` exactly as written. Supabase supplies the unique verification link; do not paste a previously received real link into the template. The template says “Welcome to GrantFlex!” and explains how to finish registration. Only emails sent after saving the template will use the new wording.

For **Reset password**:

- Subject: `Reset your GrantFlex password`
- Body: copy `supabase/email-templates/reset-password.html`.

Configure SMTP/sender identity in Supabase for production delivery and a branded sender name. HTML templates do not change the sending address. The application cannot change remote mail templates using only the public project key.

## 2. Google sign-up and sign-in

In Supabase Authentication **Providers → Google**, enable Google. Obtain an OAuth Client ID and Client Secret from Google Auth Platform (Web application).

- Configure Google's consent/branding settings for GrantFlex.
- Add local JavaScript origins such as `http://localhost:5173` where supported, plus the deployed app origin when available.
- Copy the **Supabase callback URL displayed on the Google provider page** into Google's **Authorized redirect URIs**. This is the hosted project's `https://<project-ref>.supabase.co/auth/v1/callback`, not GrantFlex's local `/auth/callback` URL.
- Save the Client ID and Client Secret in Supabase's Google provider settings. The Google client secret must never go in frontend `VITE_` environment variables.
- While Google's consent application is in testing, add the Google accounts that will test it as test users, as required by Google.

The same “Continue with Google” control can create a new account or sign an existing Google identity in. Google verifies the email during that flow; a separate GrantFlex confirmation email is normally unnecessary. Email/password registration uses Supabase's confirmation email. Enabling Google's provider alone does not customize Google's consent screen.

Official setup: https://supabase.com/docs/guides/auth/social-sign-in/auth-google
Email templates: https://supabase.com/docs/guides/auth/auth-email-templates

## 3. Existing email-link users

Accounts created by the earlier passwordless flow may not have a password. Use **Sign in → Forgot your password?** to send a recovery link and create one, or use the configured Google provider. Do not sign up again merely to add a password.

## 4. Verify the finished flow

1. Restart `npm run dev` and refresh the app.
2. Sign up using a fresh email and matching password fields. Confirm that the app shows “Check your inbox” and that the email has the GrantFlex subject and design.
3. Open a fresh confirmation link in the same browser. The callback should complete the one-time code exchange, remove the code from the address bar and display the GrantFlex introduction with **My account**, rather than Sign in/Sign up. No lesson starts automatically.
4. Select **Start now** to enter the learning path; returning learners can choose **Continue learning**.
5. Sign out, sign in with the same email/password and confirm account progress restores behind the introduction screen.
6. Try a wrong password, an unconfirmed email, password recovery, an expired confirmation link and Google sign-in after the provider is configured.

The local automated tests cover callback exchange, failure handling, sign-in/sign-up API selection, redirects, database isolation and scoring. Real email/password login, confirmation delivery and Google OAuth require these remote settings and a live test account; they are not claimed as verified until tested in the configured project.
