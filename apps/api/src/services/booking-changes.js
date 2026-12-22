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

// A new quote for the booking at the new dates, priced from the rate table as it stands now.
async function quoteNewDates(db, id, dates) {
  const booking = await findOne(db, {
    table: 'bookings',
    columns: 'id, class_id, start_at, quote_id',
    id,
  })
  const original = await withServiceRole('read_booking_quote', (admin) =>
    findOne(admin, { table: 'quotes', columns: '*', id: booking.quote_id }),
  )
  return createQuote(quoteInputFor(booking, original, dates))
}

// The database says no without saying why, so the limits are said here.
async function moveDates(db, move, args) {
  try {
    return unwrap(await db.rpc(move, args))
  } catch (error) {
    if (error.code !== 'VALIDATION_FAILED') throw error
    throw new AppError('VALIDATION_FAILED', {
      message:
        'The dates were not changed. They can be changed once, not too close to pickup, and not after a signed booking is marked ready.',
    })
  }
}

/**
 * Move the caller's booking to new dates. The price is worked out again from the rate table as a new quote,
 * then the database applies it if the change is allowed: not too close to pickup, within the number of
 * changes allowed, and a vehicle of the class is free.
 */
export async function changeBookingDates({ db }, id, dates) {
  const quote = await quoteNewDates(db, id, dates)
  const args = { p_booking_id: id, p_quote_id: quote.id }
  const changed = await moveDates(db, 'change_booking_dates', args)
  return { booking: toSummary(changed), breakdown: quote.breakdown }
}

/** What a company's booking would cost at new dates. Nothing changes until the quote is applied. */
export async function priceCompanyDates({ db }, id, dates) {
  const quote = await quoteNewDates(db, id, dates)
  const { id: quoteId, total_kes: total, security_deposit_kes: deposit } = quote
  return { quote_id: quoteId, total_kes: total, security_deposit_kes: deposit }
}

/** The company moves its booking to the dates of a quote it was shown. */
export async function applyCompanyDates({ db }, id, { quote_id: quoteId }) {
  const args = { p_booking_id: id, p_quote_id: quoteId }
  return toSummary(await moveDates(db, 'operator_change_booking_dates', args))
}
