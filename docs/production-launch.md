# Production Launch: Audit and Steps

**Date:** 1 December 2026. **Covers:** the API, the web app, and Supabase. Settings detail stays in `hosted-setup.md`; this page owns the order of work and what blocks launch. Findings about screens and the booking flow stay in `qa-analysis.md`.

## 1. Audit

Checked at commit `1e80706`, with uncommitted edits arriving in the working tree during the audit. Every check of a hosted service was read only.

### What passes

| Check | Result |
| --- | --- |
| Lint | 0 errors, 34 warnings (`max-params`) |
| Duplicate scan | 0 clones |
| Unit tests | 453 pass (API 83, web 310, shared 60) |
| Database and API tests | 475 pass on the second full run. The first run failed 2 tests in `admin-data.test.js` (admin overview and audit log); they also pass alone and as a file, so they are intermittent |
| Staging | 42 repeat page requests answered 200; the job route refuses a call without its secret |
| Not checked | Browser tests, whether CI has run, sign-in on the live site, email delivery, uploads to R2, plan levels, Supabase Auth settings, R2 CORS |

### Blockers

| # | Finding | Where |
| --- | --- | --- |
| B1 | **Anyone with the public key can write to `public_operators` and `public_car_reviews`.** Both are updatable views that skip Row Level Security, and `anon` holds insert, update, and delete. Seen in the grants; not exploited. Migration `20261201000003_security_hardening` closes it and is **not applied** | Hosted database |
| B2 | The hosted database is two migrations behind: `20261201000003` (security) and `20261201000004` (signed pickup, car rules) | Hosted database |
| B3 | **The staff second factor can be switched off in production.** `isSecondFactorPaused` blocks the pause only when `NODE_ENV` is `production`, and a Worker reads it as empty (confirmed in a local Worker). Only a stray `PAUSE_SECOND_FACTOR=true` triggers it; none is set today | `apps/api/wrangler.toml` |
| B4 | **The production API is broken.** `api.carvo.co.ke` answers health, but data requests answer 500 `Invalid API key` | `carvo-api` secrets |
| B5 | **A push to `staging` appears to deploy the production API.** `carvo-api` and `carvo-api-staging` were deployed a minute apart, twice, after commits | Cloudflare Builds |
| B6 | There is no production web app: no `carvo-web` Worker, no DNS record for `carvo.co.ke`, and no production block or script in the web config | Cloudflare, `apps/web` |
| B7 | At the committed `HEAD`, formatting fails on `apps/web/e2e/company.e2e.js`, so CI would fail. The uncommitted work fixes it: commit it | Repository |
| B8 | Staging answered 503 and 500 on 5 of 9 pages just after a deploy. The Worker uses 66 ms of CPU a request at the median (428 ms peak), far over the free plan's 10 ms. Likely cause, not proven | Cloudflare plan |
| B9 | No email can be relied on: staging has no ZeptoMail secrets, `staff_alert_email` is empty, and no MX or DMARC record was found for the domain | ZeptoMail, DNS, settings |
| B10 | Legal: the privacy policy and rental agreement are drafts; retention periods and Data Protection Commissioner registration are open | Owner, lawyer |

### Should fix

- No error tracking (a `SENTRY_DSN` secret exists but no code reads it), no uptime check, no tested restore.
- `GOOGLE_PLACES_API_KEY` is set on neither API Worker, so place suggestions are empty.
- No USD rate while the currency switch is on. `vat_percent` is 0: confirm with the accountant.
- Supabase advisor: leaked-password protection off; 5 functions with no fixed `search_path`; many functions callable without sign-in (review after B2).
- 3 moderate audit warnings in the Cloudflare adapter; 1.20.19 is offered. Re-test a request with a cookie after upgrading (see `decision-log.md`).
- Out of date: the hosting ruling and `technical-architecture.md` still say Oracle VM; `hosted-setup.md` says cron triggers are made by hand (they are in `apps/api/wrangler.toml`) and its staging size note is old. Needs the owner's say-so to change.

## 2. Shape of production

| Part | Staging | Production |
| --- | --- | --- |
| Git branch | `staging` | `main` (to create) |
| Web Worker | `carvo-web-staging`, `stage.carvo.co.ke` | `carvo-web`, `carvo.co.ke` and `www` |
| API Worker | `carvo-api-staging`, `stage.api.carvo.co.ke` | `carvo-api`, `api.carvo.co.ke` |
| Supabase | existing project `exbyqsrapbsnnmsbdaru` | **new project**, Ireland, Pro plan |
| R2 | staging buckets | new private and public buckets, own token, own media host |
| PostHog | own project | own project |

Release order, always: **database, then API, then web.**

## 3. Steps

### Step 0: close the open holes (today)

1. See what will run, then apply it to the staging database:

   ```bash
   npx supabase link --project-ref exbyqsrapbsnnmsbdaru
   ```

   ```bash
   npx supabase db push --dry-run
   ```

   ```bash
   npx supabase db push
   ```

2. In Cloudflare, `carvo-api` → Settings → Builds: disconnect it from the `staging` branch.

### Step 1: code changes

1. `apps/api/wrangler.toml`: set `NODE_ENV = "production"` in both `vars` blocks; give the production block the `api.carvo.co.ke` route.
2. `apps/web/wrangler.toml`: give the top level the `carvo.co.ke` and `www` routes and `API_URL = "https://api.carvo.co.ke"`.
3. `apps/web/package.json`: add `build:production` and `release:production`.
4. Fix the intermittent tests. Commit the work in progress, run `npm run check` and `npm run test:db`, push, and confirm CI is green on GitHub.

### Step 2: accounts and plans

1. Cloudflare: Workers Paid.
2. Supabase: a new project in `eu-west-1` on Pro (daily backups).
3. ZeptoMail: verify `carvo.co.ke`; add its SPF and DKIM records and a DMARC record. Set up a mailbox that receives staff alerts.
4. Google Cloud: a Places key limited to Places, and a Maps Embed key limited to `https://carvo.co.ke/*`.

### Step 3: Supabase production

1. Link and push migrations (as in step 0, with the new project reference). **Never run `supabase/seed.sql`.**
2. Apply every Auth setting in `hosted-setup.md` section 5, with Site URL `https://carvo.co.ke` and redirect `https://carvo.co.ke/**`.
3. Run the security advisor. No view may be writable by `anon`.
4. Note the project URL, the anon key, and the service role key.

### Step 4: R2 production

Create both buckets, the token, the CORS rules for `https://carvo.co.ke` and `https://www.carvo.co.ke`, and the media host, as in `hosted-setup.md` section 2. Check which bucket `media.carvo.co.ke` serves today before pointing production at it.

### Step 5: API

1. Set each secret, from `apps/api`: `npx wrangler secret put NAME`. Names: `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET`, `R2_PUBLIC_BUCKET`, `INTERNAL_JOB_SECRET` (new, long, random), `APP_URL` (`https://carvo.co.ke`), `ZEPTOMAIL_TOKEN`, `ZEPTOMAIL_FROM`, `GOOGLE_PLACES_API_KEY`. Never set `PAUSE_SECOND_FACTOR`, and never upload a local env file in bulk.
2. Delete the unused `SENTRY_DSN` until Sentry is built.
3. Deploy: `npm run deploy -w @carvo/api`.
4. Check: `/api/v1/health` and `/api/v1/classes` both answer 200.
5. Connect Cloudflare Builds to `main` only.

### Step 6: web

1. Create the Worker's build connection on `main`, root `/`, build `npm run build:production -w @carvo/web`, deploy `npm run release:production -w @carvo/web`.
2. Build variables: `NODE_VERSION=22`, `API_URL`, `NEXT_PUBLIC_SITE_URL=https://carvo.co.ke`, the production Supabase URL and anon key, `NEXT_PUBLIC_MEDIA_BASE_URL`, the Maps key, and the production PostHog key. All are public values; the service role key never goes here.
3. Set `brand.supportPhone` in `packages/shared/src/brand.js` to the real number.
4. Redirect `www` to the root address with a Cloudflare redirect rule.

### Step 7: data

1. Sign up on the site, make that account admin with the SQL in `hosted-setup.md` section 1.5, and enrol the authenticator app.
2. In the admin pages: settings (`staff_alert_email`, VAT), car types, locations, USD rate (or switch the currency selector off).
3. Approve the first rental company; it adds its cars, prices, photos, rules, and pin.

### Step 8: protect and watch

1. WAF, Bot Fight Mode, and rate limits as in `deployment.md`, Security at launch.
2. An uptime check on the home page and `/api/v1/health`, and an alert on Worker errors.
3. Practise one restore of a Supabase backup into a spare project, and one `npx wrangler rollback`.

### Step 9: go-live test, on production, with real inboxes

- Sign up, receive the code, sign in, reset the password.
- Search, quote, request a booking; the company is emailed, accepts, and the renter is emailed.
- Upload an ID and a licence; staff open one with a reason; the audit log shows it.
- Sign the agreement and a pickup report from both sides; the hire starts.
- Cancel a second booking.
- Two requests for the same car and dates: only one can be confirmed.
- A visitor with a cookie loads every page; accepting analytics shows events in PostHog.

Any price, availability, payment, or document-access defect blocks release.

## 4. Every release after launch

1. Merge to `staging`; CI is green.
2. `db push` to staging, then check the site.
3. `db push` to production.
4. Merge to `main`. The API deploys first; confirm health before the web build finishes.
5. Run the search-to-booking check.

A database change cannot be rolled back with the code, so each migration must work with the version already live.
