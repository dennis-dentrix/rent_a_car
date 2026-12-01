# Production Launch

**Date:** 1 December 2026. Settings detail stays in `hosted-setup.md`; this page owns the order of work and what blocks launch.

## 1. Shape (owner's ruling, 1 December 2026)

One hosted environment: production. Testing is on this computer against the local Supabase, and on GitHub (CI).

| Part | Production |
| --- | --- |
| Branches | `staging`: work, deploys nothing. `main`: deploys everything |
| Web Worker | `carvo-web`, `carvo.co.ke` and `www.carvo.co.ke` |
| API Worker | `carvo-api`, `api.carvo.co.ke` |
| Database | the existing Supabase project `exbyqsrapbsnnmsbdaru` |
| Migrations | the Supabase GitHub integration, from `main` |
| Values | each Worker's dashboard; none in Git |

Cost: Cloudflare Workers Paid (required: the web Worker is about 3.1 MiB compressed, over the free limit, and uses more processor time than the free plan allows). Supabase stays free until the first real customer, then Pro.

## 2. Open items

| # | Item | State |
| --- | --- | --- |
| O1 | `carvo-api` has an invalid Supabase key, so data requests answer 500 | Step 3 |
| O2 | No `carvo-web` Worker yet | Step 4 |
| O3 | `carvo-private` has no upload rule yet; `carvo-web-cache` exists | Step 2 |
| O4 | Booking emails are queued and never sent (12 on 1 December); `staff_alert_email` is empty; no DMARC record | Steps 3 and 5 |
| O5 | The project holds test accounts, bookings, and queued emails to test addresses | Step 6 |
| O6 | Privacy policy and rental agreement are drafts; retention periods and Data Protection Commissioner registration are open | Owner, lawyer |
| O7 | No backups on the free Supabase plan | Until Pro: export weekly |
| O8 | Two tests in `admin-data.test.js` failed once and passed on rerun | Code |
| O9 | No error tracking or uptime check; no restore practised | Step 7 |

Smaller: `GOOGLE_PLACES_API_KEY` is unset, so place suggestions are empty; there is no USD rate while the currency switch is on; `vat_percent` is 0 (confirm with the accountant); leaked-password protection is a Pro feature; 3 moderate audit warnings in the Cloudflare adapter; `technical-architecture.md` and the root `CLAUDE.md` still describe an Oracle VM (the root file also points at the deleted `docs/deployment.md`).

## 3. Steps

### Step 1: commit and check

Run `npm run check` and `npm run test:db`, commit, push `staging`, and confirm CI is green. Before that push, disconnect the staging Workers' builds (Cloudflare, each `-staging` Worker, Settings, Builds): the config no longer describes them.

### Step 2: Cloudflare account

1. Upgrade to Workers Paid.
2. R2: create the bucket `carvo-web-cache`.
3. R2 files, 2 December: `carvo-private` (documents, no public address) and `media` (public, served at `media.carvo.co.ke`). Create a new token with read and write on both. Add the upload rule to `carvo-private`: allowed origins `https://carvo.co.ke`, `https://www.carvo.co.ke`, `http://localhost:3000`; methods `PUT`, `GET`, `HEAD`; headers `Content-Type`, `Content-Length`; max age 3600. Add `https://www.carvo.co.ke` to the `media` rule. Uploads from the browser fail without these.

### Step 3: API values

`carvo-api` → Settings → Variables and Secrets, each as type **Secret** (a plain-text variable is removed by the next deploy): `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` (from the existing project), `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET`, `R2_PUBLIC_BUCKET`, `INTERNAL_JOB_SECRET` (long, random), `APP_URL` (`https://carvo.co.ke`), `ZEPTOMAIL_TOKEN`, `ZEPTOMAIL_FROM`, `GOOGLE_PLACES_API_KEY`. Never set `PAUSE_SECOND_FACTOR`. Delete the unused `SENTRY_DSN`.

**Do step 6 before saving the Supabase keys**, or queued test emails are sent.

### Step 4: create `main` and connect the builds

```bash
git switch -c main && git push -u origin main
```

| Where | Setting |
| --- | --- |
| Supabase → Integrations → GitHub | Directory `.`, production branch `main`, Deploy to production on, automatic branching off |
| `carvo-api` → Builds | Branch `main`, root `/`, no build command, deploy `npm run deploy -w @carvo/api`, builds for other branches off |
| New Worker `carvo-web` from GitHub | Branch `main`, root `/`, build `npm run build:production -w @carvo/web`, deploy `npm run release:production -w @carvo/web`, builds for other branches off |

Build variables for `carvo-web` (Settings → Build; all public): `NODE_VERSION=22`, `API_URL=https://api.carvo.co.ke`, `NEXT_PUBLIC_SITE_URL=https://carvo.co.ke`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_MEDIA_BASE_URL`, `NEXT_PUBLIC_GOOGLE_MAPS_EMBED_KEY`, `NEXT_PUBLIC_POSTHOG_KEY`. The service role key never goes here.

Deploy the API first and check `https://api.carvo.co.ke/api/v1/classes` answers 200, then the web app (its build reads the API). Add a redirect rule from `www` to the root address.

### Step 5: sign-in and email

Every setting in `hosted-setup.md` section 5, with Site URL `https://carvo.co.ke` and redirect `https://carvo.co.ke/**`, ZeptoMail as SMTP. Add a DMARC record. In the admin settings set `staff_alert_email`, and set the USD rate or switch the currency selector off.

### Step 6: clear test data

List the test accounts, companies, cars, bookings, documents, and queued emails; the owner approves the list; only then delete. Keep one admin with an authenticator app.

### Step 7: protect, watch, and test

1. In Cloudflare, for `carvo.co.ke`, `www`, and `api`: proxy on, the free managed WAF rules, and Bot Fight Mode. Rate-limit rules per visitor address (the free plan allows one rule, so start with the first): `POST` to `/auth` and below, 5 a minute; `/api/v1/quotes` and `/api/v1/enquiries`, 20 a minute; everything under `/api/`, 120 a minute. Under Attack mode is the switch to use during a flood.
   Sign-in, sign-up, and password reset have no CAPTCHA yet (it needs a Turnstile key and a code change), so Supabase counts every sign-in against the web server's one address, and the first rule is what stops one visitor using up everyone's allowance.
2. An uptime check on the home page and `/api/v1/health`.
3. Go-live test with real inboxes: sign up and reset the password; search, request a booking, accept it, and see both emails; upload an ID and licence and open one as staff; sign the agreement and a pickup report; cancel a second booking; try two requests for the same car and dates; accept analytics and see events in PostHog.
4. Delete the `-staging` Workers and `stage.` records.

Any price, availability, payment, or document-access defect blocks release.

## 4. Every release

1. On `staging`: `npm run check`, `npm run test:db`, push, CI green.
2. Merge to `main`:

   ```bash
   git switch main && git merge --ff-only staging && git push && git switch staging
   ```

3. Run the search-to-booking check on the live site.

The database, API, and web deploy side by side, in no fixed order, and a migration cannot be rolled back with the code. So each migration must work with the version already live, and code that needs a new column goes out after its migration.
