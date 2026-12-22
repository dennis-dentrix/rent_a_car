// 408 (Request Timeout). An answer, not an error thrown: the Supabase client tries again for half a minute or more
// after a thrown failure, which would keep a page waiting far past the limit.
const timedOut = () =>
  Response.json({ message: 'The service did not answer in time.' }, { status: 408 })

async function fetchUnless(limit, url, init = {}) {
  const signal = init.signal ? AbortSignal.any([init.signal, limit]) : limit
  try {
    return await fetch(url, { ...init, signal })
  } catch (error) {
    if (limit.aborted) return timedOut()
    throw error
  }
}

/** A `fetch` for a library that sets no time limit of its own: each request has `timeoutMs`. */
export const fetchWithin = (timeoutMs) => (url, init) =>
  fetchUnless(AbortSignal.timeout(timeoutMs), url, init)

/** The same, with one limit for all its requests together, counted from the first, so trying again cannot go past it. */
export function fetchWithinBudget(timeoutMs) {
  let limit
  return (url, init) => {
    limit ??= AbortSignal.timeout(timeoutMs)
    return fetchUnless(limit, url, init)
  }
}
