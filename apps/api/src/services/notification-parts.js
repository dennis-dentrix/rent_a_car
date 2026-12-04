import { formatMoney, formatShortDate, formatTime } from '@fika/shared'

// The pieces of wording that more than one email uses.
export const when = (at) => `${formatShortDate(at)} at ${formatTime(at)}`
export const stay = ({ booking }) =>
  `Booking ${booking.reference}: pickup ${when(booking.start_at)}, return ${when(booking.end_at)}.`
export const money = (kes) => formatMoney(kes, 'KES')
export const reason = ({ payload }) => (payload.note ? [`Reason: ${payload.note}.`] : [])
export const securityDeposit = ({ booking }) =>
  booking.security_deposit_kes > 0
    ? [
        `Refundable security deposit: ${money(booking.security_deposit_kes)}, paid to the company at pickup on top of the total.`,
      ]
    : []
