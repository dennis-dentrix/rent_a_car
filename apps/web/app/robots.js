import { PRIVATE_AREAS } from '@/lib/private-areas'
import { isHiddenFromSearch } from '@/lib/search-visibility'
import { absoluteUrl } from '@/lib/site'

// Search engines may crawl the public pages. Account, booking, staff, admin, and internal areas are
// closed to them; those pages also carry noindex of their own. A testing copy offers no sitemap (see
// lib/search-visibility.js).
export default function robots() {
  const isHidden = isHiddenFromSearch(process.env.NEXT_PUBLIC_SITE_URL)
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: PRIVATE_AREAS,
      },
    ],
    ...(isHidden ? {} : { sitemap: absoluteUrl('/sitemap.xml') }),
  }
}
