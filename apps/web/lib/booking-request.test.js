import { describe, expect, it } from 'vitest'
import {
  bookingBody,
  bookingErrors,
  quoteBody,
  refusal,
  typedValues,
  bookingBlocker,
} from './booking-request.js'
import { formDataFrom } from './form-data.js'

const typed = {
  full_name: 'Test Renter',
  phone: '+254700000001',
  date_of_birth: '1990-05-01',
  home_address: 'Kileleshwa, Nairobi',
  emergency_name: 'Test Relative',
  emergency_phone: '+254700000009',
  destination: 'Naivasha',
  pickup_place: 'Nairobi',
}
const EMAIL = 'renter@example.test'

describe('what the confirm step checks before booking', () => {
  it('accepts complete details', () => {
    expect(bookingErrors(typedValues(formDataFrom(typed)), EMAIL)).toBeNull()
  })

  it('needs to know where the renter takes the car from', () => {
    expect(bookingErrors({ ...typed, pickup_place: '' }, EMAIL)).toHaveProperty('pickup_place')
  })

  it('asks for drop-off or pick-up only when ticked', () => {
    const values = typedValues(formDataFrom({ ...typed, wants_dropoff: 'on' }))
    const body = bookingBody({ values, email: EMAIL, quoteId: 'q' })
    expect([body.wants_dropoff, body.wants_pickup]).toEqual([true, undefined])
  })

  it('names each detail that is missing or wrong', () => {
    const errors = bookingErrors({ ...typed, phone: '0700', date_of_birth: '' }, EMAIL)
    expect(Object.keys(errors).sort()).toEqual(['date_of_birth', 'phone'])
  })

  it('asks for a chauffeur only when the stay has one', () => {
    expect(quoteBody(formDataFrom({ car_id: 'c', with_chauffeur: '' }))).not.toHaveProperty(
      'with_chauffeur',
    )
  })
})

describe('why the server refused a booking', () => {
  const invalid = (details) => refusal({ error: 'VALIDATION_FAILED', details })

  it('puts the reason under the box it is about', () => {
    const taken = 'This phone number is already in use.'
    expect(invalid({ 'customer.phone': taken })).toEqual({
      errors: { phone: taken },
      error: expect.stringContaining('marked'),
    })
    expect(refusal({ error: 'UNDER_MINIMUM_AGE' }).errors).toHaveProperty('date_of_birth')
  })

  it('says a reason that has no box at the top of the form', () => {
    const past = 'The start time is in the past.'
    expect(invalid({ start_at: past })).toEqual({ error: past })
    expect(refusal({ error: 'BOOKING_OVERLAP' }).error).toContain('just booked')
  })

  it('names each thing that can go wrong, and falls back to a plain sentence', () => {
    const codes = ['QUOTE_EXPIRED', 'NOT_FOUND', 'UNAUTHENTICATED', 'UNREACHABLE', 'CONFLICT']
    const generic = refusal({ error: 'INTERNAL_ERROR' }).error
    codes.forEach((error) => expect(refusal({ error }).error).not.toBe(generic))
    expect(invalid({}).error).not.toBe(generic)
  })
})

describe('why a car cannot be booked as chosen', () => {
  const free = { is_free: true, total_kes: 9000 }
  const why = (car, isPassed = false) => bookingBlocker(car, { isPassed })

  it('lets a free, priced car with a time ahead be booked, and otherwise says why not', () => {
    expect(why(free)).toBeNull()
    expect(why({})).toContain('dates')
    expect(why(free, true)).toContain('passed')
    expect(why({ is_free: false })).toContain('Not available')
    expect(why({ is_free: true })).toContain('not offered')
  })
})
