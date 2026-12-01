// A copy of the site for testing (a host that starts "stage.") must not appear in search results or compete with the
// real one. Search engines may still read it, because that is how they see they are told to leave it out.
export function isHiddenFromSearch(siteUrl) {
  return new URL(siteUrl ?? 'http://localhost:3000').hostname.startsWith('stage.')
}

/** The response headers (for next.config) that keep a testing copy of the site out of search results. */
export const searchHeaders = (siteUrl) =>
  isHiddenFromSearch(siteUrl) ? [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }] : []
