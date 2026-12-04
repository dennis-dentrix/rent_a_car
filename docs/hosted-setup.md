# Hosted Setup Checklist: Supabase and Cloudflare R2

What to set up before running the API against real services. Everything so far has been tested only against the local stack (local Supabase, with its storage standing in for R2). There is one hosted environment, production (`docs/production-launch.md`); proper tests run on the local stack.

## 1. Supabase project

1. One project serves production: `exbyqsrapbsnnmsbdaru`. The free plan has no backups; move to Pro when the first real customer books.
2. The schema comes from the repository, not by hand: the Supabase GitHub integration applies `supabase/migrations/` on a push to `main`. To do it from this computer instead:

   ```bash
   npx supabase link --project-ref <your-project-ref>
   npx supabase db push
   ```

   This applies every file in `supabase/migrations/` in order. Do not run `supabase/seed.sql` on a hosted project: it creates fake accounts with a known password. It is for the local stack only.

3. Auth settings (Dashboard, Authentication):
   - Email sign-in on, and **confirm email** on.
   - Minimum password length 8 or more.
   - Multi-factor: enable the authenticator app (TOTP). Staff and admin cannot use the API without it.
   - SMTP: set the sender to ZeptoMail so sign-in, invitation, and password-reset emails are delivered.
   - Site URL and redirect URLs: the web app's address.
4. Keys (Dashboard, Settings, API Keys): the project URL, the **publishable** key (`sb_publishable_...`, public), and the **secret** key (`sb_secret_...`: server only, never in the web app or the repository). If the page offers "Create new API keys", do that first. The legacy `anon` and `service_role` keys stop working at the end of 2026, so nothing here uses them.
5. The first admin. Every new account is a customer, and only an admin can make staff. For the very first admin: sign up normally, then in the SQL editor run:

   ```sql
   update profiles set role = 'admin' where email = 'you@example.com';
   ```

   Then enrol an authenticator app for that account. Everyone after that is invited through `POST /admin/staff`.

6. Real data. Enter it through the admin API (Postman folder **Admin data**), signed in as the admin with the second factor: vehicle classes, daily rates, locations, delivery zones, extras, discounts, settings, and the USD rate (`PUT /admin/exchange-rates/USD`; there is no automatic rate refresh yet). Then add vehicles with `POST /admin/vehicles`. Set `staff_alert_email` to the address that should hear about new enquiries. `supabase/seed.sql` is a guide to the fields, not something to run.

## 2. Cloudflare R2

1. Create a **private** bucket (no public access, no custom public domain).
2. Create an API token limited to that bucket with Object Read and Write. Write includes delete, which the API uses to remove an uploaded file that is not what it claimed to be.
3. Add a CORS rule to the bucket so the browser can upload straight to it:
   - Allowed origins: the web app's address (and the staging address while testing).
   - Allowed methods: `PUT`, `GET`, `HEAD`.
   - Allowed headers: `Content-Type`, `Content-Length`.
   - Max age: 3600.
4. Note the account ID, the token's access key ID and secret, and the bucket name.
5. Create a second bucket for blog and guide images, and make it **public** through a custom domain (for example `media.example.com`). The same API token must cover it. Give it the same CORS rule, with only `PUT` and `HEAD` allowed from the web app's address. Only files under `blog/` are ever written to it.

## 3. Environment values for the API

Set these in the Cloudflare dashboard, `carvo-api` → Settings → Variables and Secrets, as type Secret. For local work use `apps/api/.env.local`. The template is `apps/api/.env.example`.

| Value                                                                                        | Where it comes from                                                                                         |
| -------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY`                            | Supabase, Settings, API                                                                                     |
| `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET`, `R2_PUBLIC_BUCKET` | Cloudflare R2: the private bucket, and the public one for guide images                                      |
| `ZEPTOMAIL_TOKEN`, `ZEPTOMAIL_FROM`                                                          | ZeptoMail: the Send Mail token, and a sender address on a verified domain. Without them emails stay queued. |
| `INTERNAL_JOB_SECRET`                                                                        | A long random string. The cron call must send it as `x-job-secret`.                                         |
| `REQUIRE_STAFF_MFA`                                                                          | `true`. Only the local file sets it to `false`.                                                             |

Leave `R2_ENDPOINT` and `R2_REGION` out: they are only for the local stand-in. The API then uses `https://<account>.r2.cloudflarestorage.com`.

## 4. Testing

The automated tests (`npm run test:db`) empty tables and create fake accounts, so they run only against the local stack. Never set `ALLOW_REMOTE_TESTS` against the hosted project. Check the live site by hand with the go-live test in `docs/production-launch.md`.

## 5. Not covered by this checklist

Tingg payments and SMS are still to be built. The two jobs (releasing unpaid holds and sending queued email) run from the cron trigger in `apps/api/wrangler.toml`. Not built: an automatic exchange-rate refresh.

## 5. Supabase Auth on the hosted project

Local values are looser (`supabase/config.toml`). On the hosted project, set these in the dashboard:

1. Site URL: the web app's address. Redirect URLs: the same address with `/**`.
2. Require email confirmation, a minimum password length of 8, and authenticator-app multi-factor.
3. Email templates: paste each file of `supabase/templates/` into the dashboard template of the same purpose, with the subject given in `apps/api/src/services/auth-emails.js`, and switch the password-changed notification on. The files are generated: change the wording there, then run `npx vitest run src/services/notification-templates.test.js -u` in `apps/api`. The reset and invitation emails link to `/auth/confirm`, a page that uses the link only when the person presses its button. The sign-up email carries an eight-digit code (`{{ .Token }}`) that the person types on `/auth/verify-email`. Set the code length to 8 and the code and link expiry to 1800 seconds.
4. Sending: SMTP through ZeptoMail, or reset and confirmation emails will not arrive at any volume.
5. Rate limits for sign-in and reset emails are set in the dashboard and at Cloudflare (`docs/production-launch.md`, step 7).
6. Password safety: turn on "Require current password" and, on the Pro plan, leaked-password protection.

## 6. Web app on Cloudflare Workers

The web app is the Worker `carvo-web`, built by `@opennextjs/cloudflare` from `apps/web`. The API is its own Worker. The browser calls `/api/...` on the site's own address; the web Worker passes those calls to the API (`next.config.mjs`), so there is no cross-site call and no CORS rule to add.

Deploying is a push to `main`; the build settings and build variables are in `docs/production-launch.md`, step 4.

- Before the first deploy, create the R2 bucket `carvo-web-cache` (the page cache). The first deploy creates the custom domains, which needs the domain's DNS on Cloudflare.
- To try the built Worker on this computer: `npm run preview -w @fika/web` serves it on http://localhost:8787. It calls the production API unless `apps/web/.dev.vars` sets `API_URL=http://localhost:4000`.
- After a deploy, check the home page, `/api/v1/health`, a car photo (served through Cloudflare Images), sign in and out, and an enquiry. Request `/privacy` twice: the second answer carries `x-opennext-cache: HIT`.

Good to know: the Worker is about 3.1 MiB compressed, and both that size and these pages need the paid plan (the free plan allows 10 ms of processor time a request). Pages and public answers that ask to `revalidate` are kept in R2 and refreshed in the background (`apps/web/open-next.config.js`); the home page, car search, and everything signed in are still built on each visit. The adapter calls Node middleware (`proxy.js`) experimental, so test sign-in and the currency cookie again after upgrading Next.js or the adapter.
