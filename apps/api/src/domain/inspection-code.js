import { createHash, randomInt, timingSafeEqual } from 'node:crypto'

// The code a renter reads from their email to sign on the company's screen: six digits, good for ten minutes and five
// tries. Only a hash tied to the one report is kept.
export const CODE_MINUTES = 10
export const MAX_TRIES = 5
// A new code brings new tries, so one cannot be asked for straight after another.
const RESEND_SECONDS = 60

export const newCode = () => String(randomInt(0, 1_000_000)).padStart(6, '0')

export const hashCode = (code, recordId) =>
  createHash('sha256').update(`${recordId}:${code}`).digest('hex')

/** True when the stored code was sent less than a minute before `now`. */
export const isTooSoonToResend = (stored, now) =>
  Boolean(stored) && new Date(stored.expires_at) - now > (CODE_MINUTES * 60 - RESEND_SECONDS) * 1000

/**
 * What a typed code is worth against the stored one: 'ok', 'wrong', 'expired', 'locked' (too many tries), or
 * 'missing' (none was sent).
 */
export function checkCode(stored, { code, recordId, now }) {
  if (!stored) return 'missing'
  if (new Date(stored.expires_at) <= now) return 'expired'
  if (stored.attempts >= MAX_TRIES) return 'locked'
  const given = Buffer.from(hashCode(code, recordId))
  return timingSafeEqual(given, Buffer.from(stored.code_hash)) ? 'ok' : 'wrong'
}
