'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { bookCarAction } from '@/app/(site)/book/actions'
import Alert from '@/components/Alert'
import { TrackEvent, useAnalytics } from '@/components/AnalyticsProvider'
import AuthForm from '@/components/AuthForm'
import HandoverChoices from '@/components/HandoverChoices'
import StayFields from '@/components/StayFields'
import { copy } from '@/copy/en'
import { useCarStay } from '@/lib/use-car-stay'

const text = copy.booking.confirm
const field = (name, extra) => ({ name, label: text.fields[name], ...extra })
const FIELDS = [
  field('full_name', { autoComplete: 'name' }),
  field('phone', { type: 'tel', autoComplete: 'tel' }),
  field('date_of_birth', { type: 'date', autoComplete: 'bday', helper: text.ageHelper }),
  field('home_address', { autoComplete: 'street-address' }),
  field('emergency_name', { helper: text.contactHelper }),
  field('emergency_phone', { type: 'tel' }),
  field('pickup_place'),
  field('destination'),
]

// Once booked: the step is counted, the button stays off, and the renter is taken to the trip.
function useBookedStep() {
  const router = useRouter()
  const { track } = useAnalytics()
  const [isBooked, setBooked] = useState(false)
  const show = ({ booking }) => {
    setBooked(true)
    track('booking_created', booking)
    router.push(`/account/bookings/${booking.booking_id}`)
  }
  return { isBooked, show }
}

function Step({ title, children }) {
  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-title-2">{title}</h2>
      {children}
    </section>
  )
}

function submitLabel(car, isPricing) {
  if (isPricing) return copy.booking.stay.pricing
  return car.booking_mode === 'request' ? text.requestSubmit : text.submit
}

/**
 * The booking, edited where it is confirmed: the dates and driver at the top, which re-price the car beside them, then
 * the renter's details. `blocker` says why it cannot be sent as it stands; `saved` is what is already known.
 */
export default function BookingForm({ car, query, hidden, blocker, saved }) {
  const opened = useBookedStep()
  const trip = useCarStay(query)
  const hasSaved = Object.values(saved).some(Boolean)
  return (
    <div className="flex flex-col gap-8">
      <TrackEvent
        name="booking_details_started"
        properties={{ vehicle_id: car.id, class_id: car.class?.id }}
      />
      <Step title={text.datesStep}>
        <StayFields car={car} query={query} trip={trip} />
        {blocker && !trip.isPricing && <Alert tone="warning" title={blocker} />}
      </Step>
      <Step title={text.detailsStep}>
        {hasSaved && <p className="text-callout text-label-2">{text.saved}</p>}
        <AuthForm
          action={bookCarAction}
          fields={FIELDS}
          hidden={hidden}
          initial={saved}
          submitLabel={submitLabel(car, trip.isPricing)}
          isBlocked={Boolean(blocker) || trip.isPricing || opened.isBooked}
          saved={text.booked}
          onSaved={opened.show}
        >
          <HandoverChoices car={car} />
        </AuthForm>
      </Step>
    </div>
  )
}
