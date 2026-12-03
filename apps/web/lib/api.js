import { logger } from '@carvo/shared/logger'

// The web app reads data from the API only, never from the database. Server-side only.
const API_URL = process.env.API_URL ?? 'http://localhost:4000'
const TIMEOUT_MS = 5000
// Joining several files into one PDF takes longer than reading a record.
const FILE_TIMEOUT_MS = 30_000

const toUrl = (path, query = {}) => {
  const url = new URL(`/api/v1${path}`, API_URL)
  Object.entries(query).forEach(([key, value]) => value && url.searchParams.set(key, value))
  return url
}

/** What a failed call tells the page: the error code, and the API's own message and per-field details when it sent them. */
const failure = (body) => ({
  error: body.error?.code ?? 'REQUEST_FAILED',
  message: body.error?.message,
  details: body.error?.details,
  ...(body.error?.request_id ? { reference: body.error.request_id } : {}),
})

const success = ({ data, meta }, schema) => {
  if (schema && !schema.safeParse(data).success) return { error: 'BAD_RESPONSE' }
  return { data, meta }
}

/**
 * One call to the API. Resolves to { data } or { error, message, details }, and never throws, so a page can show a
 * plain message when the API is slow or down.
 */
async function request(method, path, { query, token, body, cache, schema }) {
  try {
    const response = await fetch(toUrl(path, query), {
      method,
      signal: AbortSignal.timeout(TIMEOUT_MS),
      headers: {
        ...(token ? { authorization: `Bearer ${token}` } : {}),
        ...(body === undefined ? {} : { 'content-type': 'application/json' }),
      },
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
      ...cache,
    })
    const json = await response.json()
    return response.ok ? success(json, schema) : failure(json)
  } catch (error) {
    // The path only: a query can hold what someone typed.
    logger.error('api_unreachable', { method, path, reason: error?.name })
    return { error: 'UNREACHABLE' }
  }
}

/**
 * GET from the API. `revalidate` is in seconds; 0 means never cache (live availability). With a `token` the call is made
 * as that signed-in person, and what a signed-in person sees is never kept for anyone else. With a `schema`, an
 * answer that does not match it is a failure.
 */
export function apiGet(path, { query = {}, revalidate = 60, token, schema } = {}) {
  const isPrivate = revalidate === 0 || Boolean(token)
  const cache = isPrivate ? { cache: 'no-store' } : { next: { revalidate } }
  return request('GET', path, { query, token, cache, schema })
}

/** POST, PATCH, PUT, or DELETE as a signed-in person. Never cached. */
export const apiSend = (method, path, { token, body, schema } = {}) =>
  request(method, path, { token, body, schema, cache: { cache: 'no-store' } })

/** A file the API makes for a signed-in person: its response, to hand on as it is, or null when there is none. */
export async function apiFile(path, token) {
  try {
    const response = await fetch(toUrl(path), {
      headers: { authorization: `Bearer ${token}` },
      signal: AbortSignal.timeout(FILE_TIMEOUT_MS),
      cache: 'no-store',
    })
    return response.ok ? response : null
  } catch (error) {
    logger.error('api_unreachable', { method: 'GET', path, reason: error?.name })
    return null
  }
}
