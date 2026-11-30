import { describe, expect, it } from 'vitest'
import { bookingLink } from './booking-link.js'

const CAR = '24acdb55-1916-491b-8606-3e90e1c8b1a3'

describe('the way back to a booking', () => {
  it('is read from the address to continue to', () => {
    expect(bookingLink(`/book/${CAR}?start=2027-03-01&end=2027-03-04`)).toEqual({
      carId: CAR,
      query: { start: '2027-03-01', end: '2027-03-04' },
    })
  })

  it('is nothing for any other address', () => {
    for (const next of ['/account', '/book/../admin', '', undefined]) {
      expect(bookingLink(next)).toBeNull()
    }
  })
})
