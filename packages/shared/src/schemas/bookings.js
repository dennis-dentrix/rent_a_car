import { z } from 'zod'
import { BOOKING_STATUSES, CANCEL_REASONS } from '../constants.js'
import { customerFields, e164Phone, isoDateTime, pageFields } from './common.js'

export const createBookingSchema = z.strictObject({
  quote_id: z.uuid(),
  customer: z.strictObject({
    ...customerFields,
    company_id: z.uuid().optional(),
    date_of_birth: z.iso.date().optional(),
    // Needed for a car booking, like the date of birth.
    home_address: z.string().trim().min(5).max(300).optional(),
    emergency_name: z.string().trim().min(2).max(120).optional(),
    emergency_phone: e164Phone.optional(),
  }),
  // A booking of a particular car also says where the trip is going.
  destination: z.string().trim().min(2).max(200).optional(),
  pickup_place: z.string().trim().max(200).optional(),
  // Asked only of a company that offers it: the car brought to the renter, or collected after the hire.
  wants_dropoff: z.boolean().optional(),
  wants_pickup: z.boolean().optional(),
})

export const listBookingsQuerySchema = z.strictObject({
  status: z.enum(BOOKING_STATUSES).optional(),
  // `upcoming` is not over and not yet ended; `past` is every other booking.
  when: z.enum(['upcoming', 'past']).optional(),
  ...pageFields,
})

/**
 * Cancel a booking: a reason picked from the list, with room for the renter's own words, which "another reason" needs.
 * A late cancellation (close to pickup, no refund) must be acknowledged.
 */
export const cancelBookingSchema = z
  .strictObject({
    reason_code: z.enum(Object.keys(CANCEL_REASONS)),
    note: z.string().trim().max(400).optional(),
    acknowledged_no_refund: z.boolean().optional(),
  })
  .refine((input) => input.reason_code !== 'other' || Boolean(input.note), {
    message: 'Say what the reason is.',
    path: ['note'],
  })

/** Move a booking to new dates. The price is worked out again from the rate table. */
export const changeDatesSchema = z
  .strictObject({ start_at: isoDateTime, end_at: isoDateTime })
  .refine((dates) => new Date(dates.end_at) > new Date(dates.start_at), {
    message: 'end_at must be after start_at.',
    path: ['end_at'],
  })

/** A company applies the new dates it was just shown the price for. */
export const applyDatesSchema = z.strictObject({ quote_id: z.uuid() })
