# Production Launch

**Date:** 1 December 2026. Settings detail stays in `hosted-setup.md`; this page owns the order of work and what blocks launch.

## 1. Shape (owner's ruling, 1 December 2026)

One hosted environment: production. Testing is on this computer against the local Supabase, and on GitHub (CI).

| Part       | Production                                                   |
| ---------- | ------------------------------------------------------------ |
| Branches   | `staging`: work, deploys nothing. `main`: deploys everything |
| Web Worker | `carvo-web`, `fikahire.com` and `www.fikahire.com`             |
| API Worker | `carvo-api`, `api.fikahire.com`                               |
| Database   | the existing Supabase project `exbyqsrapbsnnmsbdaru`         |
| Migrations | the Supabase GitHub integration, from `main`                 |
| Values     | each Worker's dashboard; none in Git                         |

Cost: Cloudflare Workers Paid (required: the web Worker is about 3.1 MiB compressed, over the free limit, and uses more processor time than the free plan allows). Supabase stays free until the first real customer, then Pro.

## 2. Open items

| #   | Item                                                                                                                     | State                    |
| --- | ------------------------------------------------------------------------------------------------------------------------ | ------------------------ |
| O1  | `carvo-api` has an invalid Supabase key, so data requests answer 500                                                     | Step 3                   |
| O2  | No `carvo-web` Worker yet                                                                                                | Step 4                   |
| O3  | `carvo-private` has no upload rule yet; `carvo-web-cache` exists                                                         | Step 2                   |
| O4  | Booking emails are queued and never sent (12 on 1 December); `staff_alert_email` is empty; no DMARC record               | Steps 3 and 5            |
| O5  | The project holds test accounts, bookings, and queued emails to test addresses                                           | Step 6                   |
| O6  | Privacy policy and rental agreement are drafts; retention periods and Data Protection Commissioner registration are open | Owner, lawyer            |
| O7  | No backups on the free Supabase plan                                                                                     | Until Pro: export weekly |
| O8  | Two tests in `admin-data.test.js` failed once and passed on rerun                                                        | Code                     |
| O9  | No error tracking or uptime check; no restore practised                                                                  | Step 7                   |

Smaller: `GOOGLE_PLACES_API_KEY` is unset, so place suggestions are empty; there is no USD rate while the currency switch is on; `vat_percent` is 0 (confirm with the accountant); leaked-password protection is a Pro feature; 3 moderate audit warnings in the Cloudflare adapter; Cloudflare now recommends vinext for Next.js and lists OpenNext only for existing apps, warning that Node middleware (our `proxy.js`) is not supported there. It works in our tests, but run `npx vinext check` after launch to see whether to move; `technical-architecture.md` and the root `CLAUDE.md` still describe an Oracle VM (the root file also points at the deleted `docs/deployment.md`).

## 3. Steps

### Step 1: commit and check

Run `npm run check` and `npm run test:db`, commit, push `staging`, and confirm CI is green. Before that push, disconnect the staging Workers' builds (Cloudflare, each `-staging` Worker, Settings, Builds): the config no longer describes them.

### Step 2: Cloudflare account and R2

Docs: [R2 buckets](https://developers.cloudflare.com/r2/buckets/create-buckets/), [CORS](https://developers.cloudflare.com/r2/buckets/cors/).

1. Upgrade to Workers Paid.
2. R2 → Create bucket, location Western Europe, three buckets:

   | Bucket            | Holds                                  | Public address                                         |
   | ----------------- | -------------------------------------- | ------------------------------------------------------ |
   | `carvo-private`   | ID and licence files, inspection files | **None, ever**                                         |
   | `media`           | car photos, guide images               | `media.fikahire.com` (bucket Settings → Custom Domains) |
   | `carvo-web-cache` | the web app's page cache               | None                                                   |

   Delete `carvo-web-cache-staging`.

3. R2 → Manage API Tokens → Create token: Object Read & Write, limited to `carvo-private` and `media`. Keep the Access Key ID and Secret (shown once) and the account ID.
4. CORS, per bucket (Settings → CORS Policy, or `npx wrangler r2 bucket cors set NAME --file cors.json`). Changes take up to 30 seconds.
   - `carvo-private`: origins `https://fikahire.com`, `https://www.fikahire.com`, `http://localhost:3000`; methods `PUT`, `GET`, `HEAD`; headers `Content-Type`, `Content-Length`; max age 3600.
   - `media`: the same origins; methods `PUT`, `GET`, `HEAD`, `DELETE`, `POST`; header `Content-Type`.
5. Check the private bucket stays private: `npx wrangler r2 bucket domain list carvo-private` must say there are none, and the `r2.dev` address must be disabled.

### Step 3: API values

`carvo-api` → Settings → Variables and Secrets, each as type **Secret** (a plain-text variable is removed by the next deploy): `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY` (the `sb_publishable_...` and `sb_secret_...` keys from Supabase → Settings → API Keys; never the legacy `anon` and `service_role` keys, which stop working at the end of 2026), `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET`, `R2_PUBLIC_BUCKET`, `INTERNAL_JOB_SECRET` (long, random), `APP_URL` (`https://fikahire.com`), `ZEPTOMAIL_TOKEN`, `ZEPTOMAIL_FROM`, `GOOGLE_PLACES_API_KEY`, `GOOGLE_VISION_API_KEY` (a Google Cloud key restricted to the Cloud Vision API, with billing on; public pictures are checked with it before they are published, and are not checked while it is empty; the privacy policy says they are checked, so set it before that page goes live). Never set `PAUSE_SECOND_FACTOR`. Delete the unused `SENTRY_DSN`.

**Do step 6 before saving the Supabase keys**, or queued test emails are sent.

### Step 4: create `main` and the two Workers

Docs: [Workers Builds](https://developers.cloudflare.com/workers/ci-cd/builds/), [build configuration](https://developers.cloudflare.com/workers/ci-cd/builds/configuration/), [Cron Triggers](https://developers.cloudflare.com/workers/configuration/cron-triggers/), [OpenNext on Workers](https://developers.cloudflare.com/workers/framework-guides/web-apps/opennext/).

```bash
git switch -c main && git push -u origin main
```

**Supabase:** Integrations → GitHub: directory `.`, production branch `main`, Deploy to production on, automatic branching off.

**Each Worker:** Workers & Pages → Create → Import a repository (GitHub) → this repository. The project name must be the Worker's `name` in its wrangler file, or the build refuses it.

|                           | `carvo-api`                    | `carvo-web`                                |
| ------------------------- | ------------------------------ | ------------------------------------------ |
| Production branch         | `main`                         | `main`                                     |
| Root directory            | `/`                            | `/`                                        |
| Build command             | none                           | `npm run build:production -w @fika/web`   |
| Deploy command            | `npm run deploy -w @fika/api` | `npm run release:production -w @fika/web` |
| Builds for other branches | off                            | off                                        |

Build variables for `carvo-web` (Settings → Build → Variables and secrets; all public): `NODE_VERSION=22`, `API_URL=https://api.fikahire.com`, `NEXT_PUBLIC_SITE_URL=https://fikahire.com`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `NEXT_PUBLIC_MEDIA_BASE_URL`, `NEXT_PUBLIC_GOOGLE_MAPS_EMBED_KEY`, `NEXT_PUBLIC_POSTHOG_KEY`. The secret key never goes here. Runtime values for the API are step 3.

What the deploy creates from the wrangler files, so none of it is clicked by hand:

- Custom domains: `api.fikahire.com` (API); `fikahire.com` and `www.fikahire.com` (web). The domain's DNS must be on Cloudflare and those names free.
- The API's cron trigger, `* * * * *` (every minute, UTC). Per the docs, a Wrangler-managed Worker's cron triggers come only from `apps/api/wrangler.toml`: never add or edit one in the dashboard, and the next deploy replaces it. Check it ran: `carvo-api` → Settings → Trigger Events → View events (the last 100), or Workers Logs. Locally: `npm run dev:worker -w @fika/api`, then `curl "http://localhost:8787/cdn-cgi/local/scheduled"`.
- The web page cache: the R2 binding to `carvo-web-cache`, the queue (a Durable Object, which needs the paid plan), and the Worker's reference to itself. If the very first deploy complains that `carvo-web` does not exist, run the build again.

Deploy the API first and check `https://api.fikahire.com/api/v1/classes` answers 200, then the web app. Add a redirect rule from `www` to the root address.

`fikahire.co.ke` (once bought): add the domain to Cloudflare, then add `fikahire.co.ke` and `www.fikahire.co.ke` as custom domains to `routes` in `apps/web/wrangler.toml`. The web app already sends both permanently to `https://fikahire.com` (`redirectDomains` in `packages/shared/src/brand.js`). The routes are not in the file yet, because a deploy fails on a domain that is not in the account.

**Cloudflare's cache (CDN):** nothing to set up. Static files get their lifetime from `apps/web/public/_headers`, and the API marks signed-in answers `private, no-store`. After changing a public file in `media`, purge its address: Caching → Configuration → Purge Cache → Custom Purge.

### Step 5: sign-in and email

Every setting in `hosted-setup.md` section 5, with Site URL `https://fikahire.com` and redirect `https://fikahire.com/**`, ZeptoMail as SMTP. Add a DMARC record. In the admin settings set `staff_alert_email`, and set the USD rate or switch the currency selector off.

### Step 6: clear test data

List the test accounts, companies, cars, bookings, documents, and queued emails; the owner approves the list; only then delete. Keep one admin with an authenticator app.

### Step 7: protect, watch, and test

1. In Cloudflare, for `fikahire.com`, `www`, and `api`: proxy on, the free managed WAF rules, and Bot Fight Mode. Rate-limit rules per visitor address (the free plan allows one rule, so start with the first): `POST` to `/auth` and below, 5 a minute; `/api/v1/quotes` and `/api/v1/enquiries`, 20 a minute; everything under `/api/`, 120 a minute. Under Attack mode is the switch to use during a flood.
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
