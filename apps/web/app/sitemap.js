import { getAllVehicles, getListedClasses } from '@/lib/catalogue'
import { getPosts } from '@/lib/blog'
import { companyPath, getAllCompanies } from '@/lib/companies'
import { carPath } from '@/lib/live-cars'
import { absoluteUrl } from '@/lib/site'

// Public, indexable pages: the fixed ones, and one page for every car type, rental company, and car, read from the API. City,
// airport, and office pages are added here as they are built (docs/growth-seo.md section 2). Account, booking, staff,
// and admin pages never appear. If the API does not answer, the fixed pages are still listed.
// Rebuilt at most every five minutes, so a guide published today is listed today, without a deployment.
export const revalidate = 300

const FIXED_PAGES = [
  { url: absoluteUrl('/'), changeFrequency: 'weekly', priority: 1 },
  { url: absoluteUrl('/car-hire'), changeFrequency: 'weekly', priority: 0.9 },
  { url: absoluteUrl('/transfers'), changeFrequency: 'weekly', priority: 0.9 },
  { url: absoluteUrl('/events'), changeFrequency: 'weekly', priority: 0.9 },
  { url: absoluteUrl('/cars'), changeFrequency: 'daily', priority: 1 },
  { url: absoluteUrl('/operators'), changeFrequency: 'monthly', priority: 0.7 },
  { url: absoluteUrl('/rental-companies'), changeFrequency: 'daily', priority: 0.8 },
  { url: absoluteUrl('/blog'), changeFrequency: 'weekly', priority: 0.7 },
  ...['/privacy', '/terms', '/fraud-warning'].map((path) => ({
    url: absoluteUrl(path),
    changeFrequency: 'yearly',
    priority: 0.3,
  })),
]

export default async function sitemap() {
  const [classes, posts, vehicles, companies] = await Promise.all([
    getListedClasses(),
    getPosts(),
    getAllVehicles(),
    getAllCompanies(),
  ])
  const companyPages = companies.map((company) => ({
    url: absoluteUrl(companyPath(company.slug)),
    changeFrequency: 'weekly',
    priority: 0.8,
  }))
  const cars = vehicles
    .map(carPath)
    .filter(Boolean)
    .map((path) => ({ url: absoluteUrl(path), changeFrequency: 'weekly', priority: 0.7 }))
  const carTypes = (classes.data ?? []).map((item) => ({
    url: absoluteUrl(`/cars/${item.slug}`),
    changeFrequency: 'weekly',
    priority: 0.8,
  }))
  return [
    ...FIXED_PAGES,
    ...(posts.data ?? []).map((post) => ({
      url: absoluteUrl(`/blog/${post.slug}`),
      lastModified: post.updated_at,
      changeFrequency: 'monthly',
      priority: 0.8,
    })),
    ...carTypes,
    ...companyPages,
    ...cars,
  ]
}
