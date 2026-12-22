import { isSiteAddress } from '@fika/shared'

/**
 * What the access token says about the session: when it ends, and whether a second factor was used (aal2).
 * The token was already verified by Supabase when it was issued and the API verifies it on every call, so
 * reading it here only decides when to refresh and where to send the person; it never grants anything.
 */
export function readClaims(token) {
  try {
    const claims = JSON.parse(Buffer.from(token.split('.')[1], 'base64url').toString())
    const { exp, aal, sub, amr } = claims
    return typeof exp === 'number' ? { exp, aal, sub, amr } : null
  } catch {
    return null
  }
}

/** True when the token has ended, or will within `marginSeconds`, so a new one should be asked for first. */
export const isExpiring = (claims, now = Date.now(), marginSeconds = 60) =>
  !claims || claims.exp * 1000 - now <= marginSeconds * 1000

/**
 * True when only the access token has ended. The proxy renews it before every page, so finding one means the sign-in
 * service could not be reached: the person may well still be signed in.
 */
export const isRenewable = ({ claims, refreshToken }, now = Date.now()) =>
  Boolean(refreshToken) && isExpiring(claims, now, 0)

// How Supabase records a session that began from a link or code in an email.
const EMAIL_METHODS = ['otp', 'recovery']
const RESET_WINDOW_MS = 15 * 60 * 1000

/**
 * True when the person proved they read their email in the last 15 minutes. Only then may a password be set without
 * the old one, so a session left open on a shared computer cannot take the account over.
 */
export const isFromRecentEmailLink = (claims, now = Date.now()) =>
  Boolean(
    claims?.amr?.some(
      ({ method, timestamp }) =>
        EMAIL_METHODS.includes(method) && now - timestamp * 1000 <= RESET_WINDOW_MS,
    ),
  )

/**
 * Where to go after signing in: only a page on this site, never one of the sign-in pages (the new-password page apart). A
 * link from another site must not be able to send someone who just signed in somewhere else.
 */
export const safeNext = (value, fallback = '/') =>
  typeof value === 'string' && isSiteAddress(value) && !/^\/auth(?!\/reset$)(\/|$|\?)/.test(value)
    ? value
    : fallback

/** The request header the proxy fills with the address that was asked for. */
export const REQUESTED_PATH = 'x-requested-path'
