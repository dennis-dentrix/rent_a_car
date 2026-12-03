import { CalendarPlus, MessageCircle } from '@/components/icons'
import BookAgain from '@/components/BookAgain'
import Button from '@/components/Button'
import CarRules from '@/components/CarRules'
import InsetList from '@/components/InsetList'
import TripCar from '@/components/TripCar'
import { copy } from '@/copy/en'
import { carName } from '@/lib/car-facts'
import { calendarLink, isOver } from '@/lib/trip'
import { tripRows } from '@/lib/trip-rows'

const text = copy.trip

// Talking to the company, keeping the date, and coming back for the car again.
function Actions({ booking }) {
  const { car, company, status } = booking
  const over = isOver(status)
  return (
    <div className="flex flex-col gap-2">
      {car?.id && company && (
        <Button href={`/account/messages/new?car=${car.id}`} variant="tonal" isFullWidth>
          <MessageCircle size={18} aria-hidden="true" />
          {text.chat(company.name)}
        </Button>
      )}
      {!over && (
        <a
          href={calendarLink(booking, carName(car ?? {}, booking.reference))}
          download={`${booking.reference}.ics`}
          className="inline-flex min-h-touch items-center justify-center gap-2 text-callout font-semibold text-primary"
        >
          <CalendarPlus size={18} aria-hidden="true" />
          {text.calendar}
        </a>
      )}
      {over && car?.id && <BookAgain carId={car.id} />}
    </div>
  )
}

/** The side of a booking that stays put: the car, who to talk to, and the facts agreed. */
export default function TripOverview({ booking }) {
  return (
    <aside className="flex flex-col gap-4">
      <TripCar car={booking.car} company={booking.company} />
      <Actions booking={booking} />
      <section className="flex flex-col gap-2">
        <h2 className="text-headline">{text.details}</h2>
        <InsetList items={tripRows(booking)} />
        {!isOver(booking.status) && !booking.payments?.length && (
          <p className="text-footnote text-label-2">{text.payAtPickup}</p>
        )}
      </section>
      <CarRules title={copy.policies.agreed} rules={booking.terms} />
    </aside>
  )
}
