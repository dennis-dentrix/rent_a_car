import { formatMoney } from '@carvo/shared'
import { copy } from '@/copy/en'
import { momentText } from '@/lib/admin-format'
import { tripFacts } from '@/lib/trip-facts'

const text = copy.trip
const labels = copy.journey.renter
const DAY_MS = 86_400_000

const length = ({ start_at: from, end_at: to }) =>
  text.length(Math.max(1, Math.ceil((new Date(to) - new Date(from)) / DAY_MS)))

// Money already handed over, as the company recorded it.
const paidRows = (payments = []) =>
  payments
    .filter((payment) => payment.status === 'succeeded')
    .map((payment, index) => ({
      id: `paid-${index}`,
      title: text.paid(copy.hire.payment.methods[payment.method] ?? payment.method),
      detail: formatMoney(payment.amount_kes),
    }))

/** A booking's facts as list rows: when, how long, where from and to, what it costs, and what has been paid. */
export const tripRows = (booking) => [
  {
    id: 'dates',
    title: labels.dates,
    detail: `${momentText(booking.start_at)} → ${momentText(booking.end_at)} · ${length(booking)}`,
  },
  ...tripFacts(booking),
  { id: 'total', title: labels.total, detail: formatMoney(booking.total_kes) },
  ...paidRows(booking.payments),
]
