import { MessageCircle } from '@/components/icons'
import BookingThumb from '@/components/BookingThumb'
import Button from '@/components/Button'
import StatusBadge from '@/components/StatusBadge'
import { copy } from '@/copy/en'
import { bookingTitle } from '@/lib/booking-title'
import { formatStayRange } from '@/lib/stay-range'
import { countdown } from '@/lib/trip'
import { bookingDays } from '@/lib/chat-context'

const text = copy.trip

// What is left to do, said as a number, so the renter knows whether to act now.
function Readiness({ left }) {
  if (left === null) return null
  return (
    <p className={left ? 'text-callout font-semibold text-warning' : 'text-callout text-success'}>
      {left ? text.todo(left) : text.ready}
    </p>
  )
}

function Actions({ booking, left }) {
  const { car, company } = booking
  return (
    <div className="mt-auto flex flex-wrap gap-2 pt-2">
      <Button href={`/account/bookings/${booking.id}`}>{left ? text.getReady : text.open}</Button>
      {car?.id && company && (
        <Button href={`/account/messages/new?car=${car.id}`} variant="tonal">
          <MessageCircle size={18} aria-hidden="true" />
          {text.chat(company.name)}
        </Button>
      )}
    </div>
  )
}

/** The booking that matters now, large: its car, how soon it is, and the one thing to do about it. */
export default function NextBooking({ booking, typeName, left }) {
  const soon = countdown(booking, new Date())
  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-headline">{text.nextUp}</h2>
      <div className="grid overflow-hidden rounded-panel border border-separator bg-surface shadow-1 md:grid-cols-[18rem_1fr]">
        <BookingThumb booking={booking} className="aspect-[16/10] md:aspect-auto md:min-h-56" />
        <div className="flex flex-col gap-2 p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            {soon && <p className="text-title-2 text-primary">{soon}</p>}
            <StatusBadge status={booking.status} />
          </div>
          <h3 className="text-headline">{bookingTitle(booking, typeName)}</h3>
          <p className="num text-callout text-label-2">
            {[formatStayRange(bookingDays(booking)), booking.company?.name, booking.reference]
              .filter(Boolean)
              .join(' · ')}
          </p>
          <Readiness left={left} />
          <Actions booking={booking} left={left} />
        </div>
      </div>
    </section>
  )
}
