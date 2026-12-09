import { BOOK_ACTION_ID } from '@/components/CarBooking'
import { BOOK_ID } from '@/components/CarBookingCard'
import Price from '@/components/Price'
import StickySearchCta from '@/components/StickySearchCta'
import { copy } from '@/copy/en'
import { withParams } from '@/lib/query'
import { carriedChoices } from '@/lib/stay-query'

const text = copy.booking.stay

// A car that is free for the chosen dates is booked from here. With no dates the button asks for them; with dates the
// car cannot be had for, it asks for others.
const nextStep = (car, query) => {
  if (car.is_free === undefined) return { label: text.chooseDates }
  if (!car.is_free || car.total_kes === undefined) return { label: text.changeDates }
  const action = car.booking_mode === 'request' ? text.reserve : text.book
  return {
    href: withParams(`/book/${car.id}`, carriedChoices(query)),
    label: (
      <>
        {action} · <Price kes={car.total_kes} />
      </>
    ),
  }
}

/** The car page's floating button on a phone: the total and the way to book it. */
export default function CarStickyBook({ car, query }) {
  const step = nextStep(car, query)
  return (
    <StickySearchCta
      targetId={step.href ? BOOK_ACTION_ID : BOOK_ID}
      icon="book"
      isShownBelow
      {...step}
    />
  )
}
