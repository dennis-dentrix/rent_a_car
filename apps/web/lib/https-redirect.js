/**
 * The redirects that send a plain-HTTP visit of the public site to HTTPS (for next.config). Only the site's own host,
 * and only when its address is HTTPS, so local development is left alone.
 */
export function httpsRedirects(siteUrl) {
  const site = new URL(siteUrl ?? 'http://localhost:3000')
  if (site.protocol !== 'https:') return []
  return [
    {
      source: '/:path*',
      has: [
        { type: 'header', key: 'x-forwarded-proto', value: 'http' },
        { type: 'host', value: site.hostname },
      ],
      destination: `${site.origin}/:path*`,
      permanent: true,
    },
  ]
}

/** The redirects (for next.config) that send every other domain we own, and its `www`, to the main one. */
export const domainRedirects = ({ domain, redirectDomains }) =>
  redirectDomains
    .flatMap((owned) => [owned, `www.${owned}`])
    .map((host) => ({
      source: '/:path*',
      has: [{ type: 'host', value: host }],
      destination: `https://${domain}/:path*`,
      permanent: true,
    }))
