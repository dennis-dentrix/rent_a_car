import { SITE_NAME, absoluteUrl } from '@/lib/site'
import { brand } from '@carvo/shared/brand'

// schema.org markup (JSON-LD). Every value is something visible on the page or in the brand file; no
// ratings, review counts, prices, or phone numbers are invented.

// Ratings are marked up only from this many (docs/growth-seo.md section 7).
const MIN_RATINGS = 5
const CONTEXT = 'https://schema.org'

export const organizationJsonLd = () => ({
  '@context': CONTEXT,
  '@type': 'Organization',
  name: SITE_NAME,
  legalName: brand.legalName,
  url: absoluteUrl('/'),
  logo: absoluteUrl('/icon'),
})

/** `items` are { q, a } pairs: the same ones the page shows, so the markup always matches the page. */
export const faqJsonLd = (items) => ({
  '@context': CONTEXT,
  '@type': 'FAQPage',
  mainEntity: items.map((item) => ({
    '@type': 'Question',
    name: item.q,
    acceptedAnswer: { '@type': 'Answer', text: item.a },
  })),
})

/** `trail` is [{ name, path }] from the home page down to the current page. */
export const breadcrumbJsonLd = (trail) => ({
  '@context': CONTEXT,
  '@type': 'BreadcrumbList',
  itemListElement: trail.map((step, index) => ({
    '@type': 'ListItem',
    position: index + 1,
    name: step.name,
    item: absoluteUrl(step.path),
  })),
})

/** A service the company offers, described with the text the page shows. `path` is its page's address. */
export const serviceJsonLd = ({ name, description, path }) => ({
  '@context': CONTEXT,
  '@type': 'Service',
  name,
  description,
  url: absoluteUrl(path),
  areaServed: { '@type': 'Country', name: 'Kenya' },
  provider: { '@type': 'Organization', name: SITE_NAME, url: absoluteUrl('/') },
})

const ratingJsonLd = (rating) =>
  rating?.count >= MIN_RATINGS
    ? {
        aggregateRating: {
          '@type': 'AggregateRating',
          ratingValue: Number(rating.average.toFixed(1)),
          reviewCount: rating.count,
        },
      }
    : {}

/** A rental company, described with the text its page shows. Its place is marked up only when it has pinned one. */
export const companyJsonLd = ({ name, description, path, pin, imageUrl, logoUrl }) => ({
  '@context': CONTEXT,
  '@type': 'AutoRental',
  name,
  description,
  url: absoluteUrl(path),
  areaServed: { '@type': 'Country', name: 'Kenya' },
  ...(imageUrl ? { image: imageUrl } : {}),
  ...(logoUrl ? { logo: logoUrl } : {}),
  ...(pin
    ? {
        geo: { '@type': 'GeoCoordinates', latitude: pin.latitude, longitude: pin.longitude },
      }
    : {}),
})

/** A car or car type with its daily rate, as one offer priced per day, and its renters' rating when there is one. */
export const productJsonLd = ({ name, description, path, priceKes, rating }) => ({
  '@context': CONTEXT,
  '@type': 'Product',
  name,
  description,
  category: 'Car rental',
  url: absoluteUrl(path),
  ...ratingJsonLd(rating),
  ...(priceKes === null
    ? {}
    : {
        offers: {
          '@type': 'Offer',
          url: absoluteUrl(path),
          priceCurrency: 'KES',
          price: priceKes,
          priceSpecification: {
            '@type': 'UnitPriceSpecification',
            price: priceKes,
            priceCurrency: 'KES',
            unitCode: 'DAY',
          },
        },
      }),
})

/** An article, described with the text the page shows. The company is both author and publisher. */
export const articleJsonLd = ({ title, description, path, published, updated, imageUrl }) => ({
  '@context': CONTEXT,
  '@type': 'Article',
  headline: title,
  description,
  datePublished: published,
  dateModified: updated ?? published,
  mainEntityOfPage: absoluteUrl(path),
  image: imageUrl ?? absoluteUrl('/opengraph-image'),
  author: { '@type': 'Organization', name: SITE_NAME, url: absoluteUrl('/') },
  publisher: {
    '@type': 'Organization',
    name: SITE_NAME,
    logo: { '@type': 'ImageObject', url: absoluteUrl('/icon') },
  },
})
