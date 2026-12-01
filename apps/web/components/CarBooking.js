'use client'

import { useState } from 'react'
import BookBar from '@/components/BookBar'
import PriceLines from '@/components/PriceLines'
import StayFields from '@/components/StayFields'
import { copy } from '@/copy/en'
import { bookingBlocker } from '@/lib/booking-request'
import { carName } from '@/lib/car-facts'
import { cx } from '@/lib/cx'
import { withParams } from '@/lib/query'
import { carriedChoices, wantsChauffeur } from '@/lib/stay-query'
import { useCarStay } from '@/lib/use-car-stay'

const text = copy.booking.stay
export const BOOK_ACTION_ID = 'book-action'

// What can be done with the chosen dates: book, or be told why not. Without dates the bar asks for them.
function NextStep({ car, query, isPassed, isPricing, onNeedDates }) {
  const shared = { car, name: carName(car, car.class?.name), isBusy: isPricing }
  if (isPricing) return <BookBar {...shared} label={text.pricing} />
  if (car.is_free === undefined) {
    return <BookBar {...shared} label={text.barDates} onClick={onNeedDates} />
  }
  const blocker = bookingBlocker(car, { isPassed })
  if (blocker) return <p className="text-body text-error">{blocker}</p>
  const label = car.booking_mode === 'request' ? text.barRequest : text.barBook
  return (
    <BookBar
      {...shared}
      label={label}
      href={withParams(`/book/${car.id}`, carriedChoices(query))}
    />
  )
}

/** The dates and driver for one car, its price for them as the server works it out, and the bar that books it. */
export default function CarBooking({ car, query, isPassed, isSideBySide = false }) {
  const trip = useCarStay(query)
  const [needsDates, setNeedsDates] = useState(false)
  const { isPricing } = trip
  return (
    <div className="flex flex-col gap-4">
      <div className={cx('grid gap-4', isSideBySide && 'wide:grid-cols-2 wide:gap-6')}>
        <div className="flex flex-col gap-3">
          <StayFields
            car={car}
            query={query}
            trip={trip}
            needsDates={needsDates}
            onPicked={() => setNeedsDates(false)}
          />
        </div>
        <div aria-live="polite" aria-busy={isPricing} className={isPricing ? 'opacity-50' : ''}>
          <PriceLines car={car} hasChauffeur={wantsChauffeur(query)} />
        </div>
      </div>
      <div id={BOOK_ACTION_ID}>
        <NextStep
          car={car}
          query={query}
          isPassed={isPassed}
          isPricing={isPricing}
          onNeedDates={() => setNeedsDates(true)}
        />
      </div>
      <p className="text-center text-footnote text-label-2">
        {car.booking_mode === 'request' ? text.requestNote : text.payLater}
      </p>
    </div>
  )
}
