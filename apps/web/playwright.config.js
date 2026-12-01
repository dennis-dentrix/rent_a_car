import { readFileSync } from 'node:fs'
import { parseEnv } from 'node:util'
import { defineConfig, devices } from '@playwright/test'

// Browser tests of the renter's journey, run against the local database only: `npm run test:e2e`. They start their
// own API and a built copy of the website on separate ports, so a running development server is left alone.
const local = parseEnv(readFileSync(new URL('../api/.env.test', import.meta.url), 'utf8'))
if (!/^http:\/\/(127\.0\.0\.1|localhost):/.test(local.SUPABASE_URL)) {
  throw new Error('Browser tests only run against a local database.')
}
const API = 'http://localhost:4100'
const WEB = 'http://localhost:3100'
// What the tests need to list a car for themselves (e2e/local-car.js).
Object.assign(process.env, {
  E2E_API_URL: API,
  E2E_SUPABASE_URL: local.SUPABASE_URL,
  E2E_SUPABASE_PUBLISHABLE_KEY: local.SUPABASE_PUBLISHABLE_KEY,
})

export default defineConfig({
  testDir: './e2e',
  testMatch: '*.e2e.js',
  timeout: 60_000,
  // The tests share one local database and one seeded renter, so they run one at a time.
  workers: 1,
  reporter: 'list',
  // A developer's installed Chrome is used locally; CI installs the browser it needs.
  use: {
    ...devices['Pixel 7'],
    baseURL: WEB,
    channel: process.env.CI ? undefined : 'chrome',
    trace: 'retain-on-failure',
  },
  outputDir: '../../test-results',
  webServer: [
    {
      command: 'node src/server.js',
      cwd: '../api',
      url: `${API}/api/v1/classes`,
      env: { ...local, PORT: '4100', APP_URL: WEB },
    },
    {
      command: 'npx next build && npx next start -p 3100',
      url: WEB,
      timeout: 240_000,
      env: {
        API_URL: API,
        NEXT_PUBLIC_SITE_URL: WEB,
        NEXT_PUBLIC_SUPABASE_URL: local.SUPABASE_URL,
        NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: local.SUPABASE_PUBLISHABLE_KEY,
        NEXT_PUBLIC_MEDIA_BASE_URL: `${local.SUPABASE_URL}/storage/v1/object/public/${local.R2_PUBLIC_BUCKET}`,
        NEXT_PUBLIC_POSTHOG_KEY: '',
        NEXT_PUBLIC_GOOGLE_MAPS_EMBED_KEY: '',
      },
    },
  ],
})
