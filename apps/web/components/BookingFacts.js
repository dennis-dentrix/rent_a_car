import { formatMoney } from '@fika/shared'
import InsetList from '@/components/InsetList'
import { Fold } from '@/components/Panel'
import { copy } from '@/copy/en'
import { momentText, personName } from '@/lib/admin-format'
import { tripFacts } from '@/lib/trip-facts'
import { depositRows } from '@/lib/trip-rows'

const text = copy.admin.bookings

// Who the renter is, as far as they have said; a company is told only once the hire is agreed.
const renterRows = (renter) =>
  [
    ['born', renter.date_of_birth],
    ['address', renter.home_address],
    ['emergency', [renter.emergency_name, renter.emergency_phone].filter(Boolean).join(' · ')],
  ]
    .filter(([, value]) => value)
    .map(([id, detail]) => ({ id, title: text[id], detail }))

const facts = (booking, className) => [
  { id: 'customer', title: text.customer, detail: personName(booking.customer) },
  {
    id: 'vehicle',
    title: text.vehicle,
    detail: booking.vehicle
      ? `${booking.vehicle.make} ${booking.vehicle.model} · ${booking.vehicle.registration}`
      : `${className ?? ''} ${text.noVehicle}`.trim(),
  },
  {
    id: 'dates',
    title: text.dates,
    detail: `${momentText(booking.start_at)} → ${momentText(booking.end_at)}`,
  },
  { id: 'total', title: text.total, detail: formatMoney(booking.total_kes) },
  { id: 'balance', title: text.balance, detail: formatMoney(booking.balance_kes) },
  ...depositRows(booking),
  // What the company checks and plans with, when the renter gave it.
  ...tripFacts(booking),
  ...renterRows(booking.customer ?? {}),
]

/** Who, what car, when, and how much, as one list. Shared by the admin's and the operator's booking pages. */
export default function BookingFacts({ booking, className }) {
  return (
    <Fold title={text.factsTitle}>
      <InsetList items={facts(booking, className)} />
    </Fold>
  )
}

/** The booking's status history. */
export function BookingTimeline({ events }) {
  const items = events.map((event, index) => ({
    id: `${index}-${event.created_at}`,
    title: copy.status[event.to_status],
    detail: [momentText(event.created_at), event.actor?.full_name, event.note]
      .filter(Boolean)
      .join(' · '),
  }))
  return (
    <Fold title={text.history}>
      <InsetList items={items} />
    </Fold>
  )
}
