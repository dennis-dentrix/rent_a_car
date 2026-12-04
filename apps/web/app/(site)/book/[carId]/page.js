import { redirect } from 'next/navigation'
import BackLink from '@/components/BackLink'
import BookingForm from '@/components/BookingForm'
import BookingSummary from '@/components/BookingSummary'
import LargeTitle from '@/components/LargeTitle'
import LoadError from '@/components/LoadError'
import { copy } from '@/copy/en'
import { requireRole } from '@/lib/auth/session'
import { bookingBlocker } from '@/lib/booking-request'
import { getVehicle } from '@/lib/catalogue'
import { carPath } from '@/lib/live-cars'
import { withParams } from '@/lib/query'
import { hasPassed } from '@/lib/stay-range'
import { carriedChoices, currentQuery, stayRequest } from '@/lib/stay-query'

const text = copy.booking.confirm

export const metadata = { title: text.title, robots: { index: false, follow: false } }

const hidden = (car, request) => ({
  car_id: car.id,
  start_at: request.from,
  end_at: request.to,
  with_chauffeur: request.with_chauffeur,
  total: car.total_kes,
})

// What the account and the search already know, so the renter types as little as possible.
const knownDetails = (profile, query) => ({
  full_name: profile.full_name,
  phone: profile.phone,
  date_of_birth: profile.date_of_birth,
  home_address: profile.home_address,
  emergency_name: profile.emergency_name,
  emergency_phone: profile.emergency_phone,
  pickup_place: query.pickup,
  destination: query.dropoff,
})

// One page for the whole booking: the stay and the renter's details on one side, the car and its price on the other.
// A visitor signs in first and returns here.
export default async function BookCarPage({ params, searchParams }) {
  const { carId } = await params
  const query = currentQuery(await searchParams, new Date())
  const { profile } = await requireRole(null, `/book/${carId}`)
  const request = stayRequest(query)
  const { data: car, error } = await getVehicle(carId, request)
  // A car that is gone sends the renter to the others; a failure to ask keeps them here to try again.
  if (error === 'NOT_FOUND' || error === 'VALIDATION_FAILED') redirect('/cars')
  if (error) {
    const retry = withParams(`/book/${carId}`, carriedChoices(query))
    return <LoadError text={copy.trip.loadFailed} href={retry} />
  }
  const back = withParams(carPath(car) ?? '/cars', carriedChoices(query))
  const isRequest = car.booking_mode === 'request'
  return (
    <div className="flex flex-col gap-5">
      <BackLink href={back}>← {text.back}</BackLink>
      <LargeTitle subtitle={isRequest ? text.requestNote : text.subtitle}>
        {isRequest ? text.requestTitle : text.title}
      </LargeTitle>
      <div className="grid items-start gap-8 lg:grid-cols-[1fr_24rem]">
        <div className="lg:sticky lg:top-28 lg:order-last">
          <BookingSummary car={car} query={query} />
        </div>
        <BookingForm
          car={car}
          query={query}
          hidden={hidden(car, request)}
          blocker={bookingBlocker(car, { isPassed: hasPassed(query, new Date()) })}
          saved={knownDetails(profile, query)}
        />
      </div>
    </div>
  )
}
