# Deployment: Oracle VM with Docker Compose and Caddy

How the site runs on one Oracle Cloud VM (Johannesburg). The files are in `deploy/`:

| File | What it does |
| --- | --- |
| `deploy/compose.yaml` | Three containers: `caddy` (the only one open to the internet), `api`, and `web`. |
| `deploy/Caddyfile` | Sends `/api/*` to the API and everything else to the web app. Adds security headers, compresses, limits request bodies to 1 MB, and passes on the real visitor address. |
| `deploy/.env.example` | The stack's own settings: host name, ports, and the public values built into the web app. |

Traffic path: browser, Cloudflare (DNS, WAF, rate limits), the VM's Caddy, then the API or web container. The API and web containers have no public port; only Caddy publishes 80 and 443.

## One-time setup

1. **VM.** Create the Oracle VM (check the current free-tier size in the console first) and install Docker with the Compose plugin. Use the Johannesburg region.
2. **Firewall.** In the Oracle network security list, allow inbound 80 and 443 only from Cloudflare's address ranges (https://www.cloudflare.com/ips/), and SSH only from your own address. Nothing else is open.
3. **Cloudflare.** Point the host name at the VM with the proxy on. Set SSL/TLS mode to **Full (strict)**. Caddy gets its certificate by itself; if you prefer a Cloudflare Origin certificate, mount it and add a `tls` line in the Caddyfile.
4. **Code.** Clone the repository onto the VM.
5. **Settings.** In `deploy/`, copy `.env.example` to `.env` and set `SITE_ADDRESS` (for example `example.co.ke`), `ACME_EMAIL`, and the `NEXT_PUBLIC_*` values.
6. **Secrets.** Create `apps/api/.env.local` from `apps/api/.env.example` with the hosted Supabase and R2 values (see `docs/hosted-setup.md`). Keep `REQUIRE_STAFF_MFA=true`. Create `apps/web/.env.local` if the web app needs server-side secrets. These files stay on the VM and are never committed.
7. **Start.**

   ```bash
   cd deploy
   docker compose up -d --build
   ```

8. **Check.** Open `https://<your host>/api/v1/health` (it answers `{"data":{"status":"ok"}}`) and the home page.
9. **Cron.** Create the two Cloudflare Cron Triggers that call the API, as set out in `docs/hosted-setup.md`.

Use separate VMs, separate `.env` files, and separate Supabase and R2 projects for staging and production.

## Updating

```bash
git pull
cd deploy
docker compose up -d --build
```

Compose rebuilds only what changed. Changing a `NEXT_PUBLIC_*` value needs `docker compose up -d --build web`, because those values are written into the browser code when the image is built. Apply new database migrations first with `npx supabase db push` (from a machine linked to the project), then deploy the code that uses them.

To go back, check out the previous commit and run the same command.

## Everyday commands

```bash
docker compose ps                  # health of each container
docker compose logs -f api         # follow the API log (JSON lines)
docker compose logs caddy          # access log
docker compose restart api
```

Logs rotate at 10 MB, five files each.

## What the setup does for safety

- Containers run as a non-root user, with a read-only filesystem, no extra Linux capabilities, and no privilege escalation. The web app gets a small temporary area for its cache.
- Caddy trusts the visitor address only from Cloudflare's ranges, and sends the apps that address, so a visitor cannot write a false one into a header. This matters because the agreement signature records the signer's address.
- The Cloudflare ranges in `compose.yaml` are a copy. Refresh them from the link above now and then.
- Caddy drops any request that does not come from Cloudflare (or the VM's private network), drops slow requests, and keeps the one-time `token_hash` of email links out of its log. The host name must therefore be proxied by Cloudflare.
- `/api/v1/internal/*` is reachable from the internet, because Cloudflare Cron calls it. The `x-job-secret` header is the guard, so keep `INTERNAL_JOB_SECRET` long and random.

## Security at launch

The code cannot stop a flood by itself. Set these in the Cloudflare dashboard, for staging and production:

1. **Proxy** on for every public host name, including the Workers domains. Turn on the free managed WAF rules and Bot Fight Mode.
2. **Rate limiting rules**, per visitor address (api-spec section 9; the free plan allows one rule, so start with the first):
   - `POST` to `/auth` and every path under it: 5 per minute.
   - `/api/v1/quotes` and `/api/v1/enquiries`: 20 per minute.
   - Everything under `/api/`: 120 per minute. Leave out the web server's own address, which calls the API for every visitor.
3. **CAPTCHA** on sign-in, sign-up, and password reset needs a Turnstile key and a code change. Until then, Supabase counts every sign-in against the web server's one address, so the rules in step 2 are what stop one visitor using up everyone's allowance.
4. **Under Attack mode** is the switch to use during a flood.

In Supabase, set the items in `docs/hosted-setup.md` section 5 and read the security advisor after each migration.

## Not covered

Backups of the database and the off-site copy in Oracle Object Storage, uptime checks (Cloudflare health checks and Sentry), the CI pipeline that builds and scans the images, and automatic deployment. The web app is still the placeholder page.
