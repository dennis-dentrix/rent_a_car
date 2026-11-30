'use client'

import { useState } from 'react'
import Button from '@/components/Button'
import CarRatePrice from '@/components/CarRatePrice'
import StayFields from '@/components/StayFields'
import { copy } from '@/copy/en'
import { bookingBlocker } from '@/lib/booking-request'
import { withParams } from '@/lib/query'
import { carriedChoices, wantsChauffeur } from '@/lib/stay-query'
import { useCarStay } from '@/lib/use-car-stay'

const text = copy.booking.stay
export const BOOK_ACTION_ID = 'book-action'

// What can be done with the chosen dates: book, or be told why not. Without dates the button asks for them.
function NextStep({ car, query, isPassed, onNeedDates }) {
  const label = car.booking_mode === 'request' ? text.reserve : text.book
  if (car.is_free === undefined) {
    return (
      <Button isFullWidth onClick={onNeedDates}>
        {label}
      </Button>
    )
  }
  const blocker = bookingBlocker(car, { isPassed })
  if (blocker) return <p className="text-body text-error">{blocker}</p>
  return (
    <Button href={withParams(`/book/${car.id}`, carriedChoices(query))} isFullWidth>
      {label}
    </Button>
  )
}

/** The dates and driver for one car, its price for them as the server works it out, and the button to book. */
export default function CarBooking({ car, query, isPassed }) {
  const trip = useCarStay(query)
  const [needsDates, setNeedsDates] = useState(false)
  const { isPricing } = trip
  return (
    <div className="flex flex-col gap-3">
      <div aria-live="polite" aria-busy={isPricing} className={isPricing ? 'opacity-50' : ''}>
        <CarRatePrice car={car} hasChauffeur={wantsChauffeur(query)} />
      </div>
      <StayFields
        car={car}
        query={query}
        trip={trip}
        needsDates={needsDates}
        onPicked={() => setNeedsDates(false)}
      />
      <div id={BOOK_ACTION_ID}>
        {isPricing ? (
          <Button isFullWidth disabled>
            {text.pricing}
          </Button>
        ) : (
          <NextStep
            car={car}
            query={query}
            isPassed={isPassed}
            onNeedDates={() => setNeedsDates(true)}
          />
        )}
      </div>
      <p className="text-center text-footnote text-label-2">
        {car.booking_mode === 'request' ? text.requestNote : text.payLater}
      </p>
    </div>
  )
}
