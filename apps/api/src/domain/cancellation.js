import { CANCEL_REASONS } from '@carvo/shared'

/** The line kept with a cancellation, which the company reads: late first, then the reason and the renter's words. */
export function cancellationNote({ reason_code: code, note }, isLate) {
  const reason = [CANCEL_REASONS[code], note].filter(Boolean).join(': ')
  return isLate ? `Late cancellation. ${reason}` : reason
}
