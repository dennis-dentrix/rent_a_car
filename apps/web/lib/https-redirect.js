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
