import { companyListResponseSchema, companyResponseSchema } from '@carvo/shared'
import { allPages } from '@/lib/all-pages'
import { apiGet } from '@/lib/api'

/** The address of a company's page. */
export const companyPath = (slug) => `/rental-companies/${slug}`

/** Approved companies with a listed car, newest first. */
export const getCompanies = (cursor) =>
  apiGet('/companies', {
    query: { limit: 100, cursor },
    revalidate: 60,
    schema: companyListResponseSchema,
  })

export const getAllCompanies = () => allPages(getCompanies)

// The page shows each car's price, so it is read fresh, as a car's own page is.
export const getCompany = (slug) =>
  apiGet(`/companies/${encodeURIComponent(slug)}`, {
    revalidate: 0,
    schema: companyResponseSchema,
  })

const MAX_DESCRIPTION = 155

/** The line shown under the company in search results: its own words, cut at a word, or else the plain default. */
export function companyDescription({ about }, fallback) {
  const text = about?.replace(/\s+/g, ' ').trim()
  if (!text) return fallback
  if (text.length <= MAX_DESCRIPTION) return text
  return `${text.slice(0, MAX_DESCRIPTION - 1).replace(/\s+\S*$/, '')}…`
}

/** The pinned place of a company, or null when it has not set one. */
export const companyPin = ({ latitude, longitude }) =>
  latitude === null || latitude === undefined ? null : { latitude, longitude }
