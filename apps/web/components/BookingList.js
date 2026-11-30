import Link from 'next/link'
import BookingThumb from '@/components/BookingThumb'
import Button from '@/components/Button'
import StatusBadge from '@/components/StatusBadge'
import { copy } from '@/copy/en'
import { bookingTitle } from '@/lib/booking-title'
import { bookingDays } from '@/lib/chat-context'
import { formatStayRange } from '@/lib/stay-range'

function Row({ booking, typeName, againPath }) {
  return (
    <li className="flex flex-wrap items-center gap-3 p-3">
      <Link
        href={`/account/bookings/${booking.id}`}
        className="state-layer flex min-w-0 flex-1 basis-64 items-center gap-3 rounded-control"
      >
        <BookingThumb
          booking={booking}
          sizes="96px"
          className="h-16 w-24 shrink-0 rounded-control"
        />
        <span className="min-w-0">
          <span className="block truncate text-headline">{bookingTitle(booking, typeName)}</span>
          <span className="num block text-footnote text-label-2">
            {formatStayRange(bookingDays(booking))} · {booking.reference}
          </span>
          {booking.has_news && (
            <span className="block text-footnote font-bold text-primary">
              {copy.alerts.updated}
            </span>
          )}
        </span>
      </Link>
      <StatusBadge status={booking.status} />
      {againPath && (
        <Button href={againPath} variant="tonal" size="compact">
          {copy.trip.againShort}
        </Button>
      )}
    </li>
  )
}

/**
 * A renter's bookings under a heading. `names` maps a car type's id to its name; `againPaths` maps a car's id to its
 * page, for the cars that can be booked again.
 */
export default function BookingList({ title, bookings, names, againPaths }) {
  if (!bookings.length) return null
  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-headline">{title}</h2>
      <ul className="divide-y divide-separator rounded-panel border border-separator bg-surface">
        {bookings.map((booking) => (
          <Row
            key={booking.id}
            booking={booking}
            typeName={names.get(booking.class_id)}
            againPath={againPaths?.get(booking.car?.id)}
          />
        ))}
      </ul>
    </section>
  )
}
