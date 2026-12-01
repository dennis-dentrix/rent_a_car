import { cancellationNote } from '../domain/cancellation.js'
import { AppError, fieldError } from '../lib/errors.js'
import { unwrap, withServiceRole } from '../lib/supabase.js'
import { toSummary } from './bookings.js'
import { createQuote } from './quotes.js'
import { findOne } from './records.js'

/** What cancelling would do right now: whether it can be done, the refund, and whether it would be late. */
export async function previewCancellation({ db }, id) {
  const preview = unwrap(await db.rpc('cancellation_preview', { p_booking_id: id }))
  // A request the company has not answered can be withdrawn.
  return preview.status === 'requested' ? { ...preview, can_cancel: true } : preview
}

const withdrawRequest = async (db, id, reason) => {
  unwrap(await db.rpc('withdraw_request', { p_booking_id: id, p_reason: reason }))
  return { status: 'cancelled', refund_kes: 0, policy_window: 'nothing_paid' }
}

/** Cancel the caller's own booking. The database applies the 24-hour policy and records the refund owed. */
export async function cancelBooking({ db }, id, input) {
  const preview = await previewCancellation({ db }, id)
  const isLate = preview.policy_window === 'no_refund'
  if (isLate && !input.acknowledged_no_refund) {
    throw fieldError(
      'acknowledged_no_refund',
      'Pickup is close. Confirm that you understand this counts as a late cancellation.',
    )
  }
  const reason = cancellationNote(input, isLate)
  if (preview.status === 'requested') return withdrawRequest(db, id, reason)
  return unwrap(
    await db.rpc('cancel_booking', {
      p_booking_id: id,
      p_reason: reason,
      p_acknowledged: input.acknowledged_no_refund ?? false,
    }),
  )
}

const moveIso = (iso, milliseconds) =>
  new Date(new Date(iso).getTime() + milliseconds).toISOString()

// A booked car stays the same car; otherwise any car of the booking's class will do.
const offeredBy = (booking, quote) =>
  quote.vehicle_id
    ? { vehicle_id: quote.vehicle_id, with_chauffeur: quote.with_chauffeur }
    : { class_id: booking.class_id }

/** The quote request for the new dates: same car or class, extras, currency, and service as the original quote. */
function quoteInputFor(booking, quote, { start_at, end_at }) {
  const shift = new Date(start_at).getTime() - new Date(booking.start_at).getTime()
  const delivery = quote.handover_type === 'delivery'
  return {
    ...offeredBy(booking, quote),
    start_at,
    end_at,
    handover: delivery
      ? {
          type: 'delivery',
          address: quote.delivery_address,
          delivery_zone_id: quote.delivery_zone_id,
          window_start: moveIso(quote.delivery_window_start, shift),
          window_end: moveIso(quote.delivery_window_end, shift),
        }
      : { type: 'office' },
    pickup_location_id: quote.pickup_location_id,
    extras: quote.extra_ids,
    currency: quote.display_currency,
    service: quote.service,
  }
}

/**
 * Move the caller's booking to new dates. The price is worked out again from the rate table as a new quote,
 * then the database applies it if the change is allowed: not too close to pickup, within the number of
 * changes allowed, and a vehicle of the class is free.
 */
export async function changeBookingDates({ db }, id, dates) {
  const booking = await findOne(db, 'bookings', 'id, class_id, start_at, quote_id', id)
  const original = await withServiceRole('read_booking_quote', (admin) =>
    findOne(admin, 'quotes', '*', booking.quote_id),
  )
  const quote = await createQuote(quoteInputFor(booking, original, dates))
  const changed = unwrap(
    await db.rpc('change_booking_dates', { p_booking_id: id, p_quote_id: quote.id }),
  )
  return { booking: toSummary(changed), breakdown: quote.breakdown }
}
