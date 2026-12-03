import { ERROR_CODES } from '@carvo/shared'
import { copy } from '@/copy/en'

// Not reached, or the API's own fault. Anything else is an answer: it heard the question and refused.
const OUTAGES = ['UNREACHABLE', 'INTERNAL_ERROR', 'REQUEST_FAILED', 'BAD_RESPONSE', 'RATE_LIMITED']

export const isOutage = (code) => OUTAGES.includes(code)

// The server's catch-all says nothing a person can use.
const isTelling = (message) => Boolean(message) && message !== ERROR_CODES.INTERNAL_ERROR.message

/**
 * What to tell someone when a call failed: the server's own explanation where it gave one, otherwise what happened
 * and what to do. A fault of ours also carries the reference that finds it in the logs.
 */
export function problemFor({ error, message, reference }) {
  if (error === 'UNREACHABLE') return copy.errors.unreachable
  const said = isTelling(message) ? message : copy.errors.ourFault
  return reference ? `${said} ${copy.errors.page.reference(reference)}` : said
}

// Why Supabase would not create an account or change a password, in words. Anything unnamed is a fault, not a mistake.
export function authProblem({ code }) {
  const { errors } = copy.auth
  const known = {
    user_already_exists: errors.exists,
    weak_password: errors.weak,
    same_password: errors.sameAsOld,
    over_request_rate_limit: errors.tooMany,
    over_email_send_rate_limit: errors.tooMany,
  }
  return known[code] ?? copy.errors.ourFault
}

/** What the sign-in form says when Supabase would not sign the person in. */
export function signInProblem(_error) {
  // TODO(human): say something truer than "wrong email or password" when that is not what happened.
  return copy.auth.errors.credentials
}
