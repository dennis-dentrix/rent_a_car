import { defineCloudflareConfig } from '@opennextjs/cloudflare'
import r2IncrementalCache from '@opennextjs/cloudflare/overrides/incremental-cache/r2-incremental-cache'
import doQueue from '@opennextjs/cloudflare/overrides/queue/do-queue'

// The page cache. A built page (and a public answer fetched with `revalidate`) is kept in R2 and served again; when it
// is older than its time, it is still served while one fresh copy is made (the queue stops two being made at once).
// Prices, availability, and anything signed in are never kept (lib/api.js). No page is refreshed on demand, so there
// is no tag cache. Cache interception serves a kept page without starting Next, which saves processor time.
export default defineCloudflareConfig({
  incrementalCache: r2IncrementalCache,
  queue: doQueue,
  enableCacheInterception: true,
})
