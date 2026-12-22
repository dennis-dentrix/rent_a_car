import { OVER_STATUSES } from '@fika/shared'
import { z } from 'zod'
import { AppError, fieldError } from '../lib/errors.js'
import { unwrap, withServiceRole } from '../lib/supabase.js'
import { listPage } from '../lib/pagination.js'
import { getJourney } from './booking-journey.js'
import { findOne } from './records.js'

// The fields a customer sees on every booking response. Nothing else leaves the server.
const SUMMARY_FIELDS = [
  'id',
  'reference',
  'status',
  'start_at',
  'end_at',
  'handover_type',
  'pickup_location_id',
  'class_id',
  'total_kes',
  'deposit_kes',
  'security_deposit_kes',
  'balance_kes',
  'hold_expires_at',
  'refund_due_kes',
  'date_changes',
  'destination',
]
export const LIST_COLUMNS = [...SUMMARY_FIELDS, 'created_at'].join(', ')
// Where the trip starts and goes, what was asked of the company, and the rules agreed to. Part of one booking, not of
// a list.
const TRIP_FIELDS = ['pickup_place', 'destination', 'wants_dropoff', 'wants_pickup', 'terms']
const DETAIL_COLUMNS = `${LIST_COLUMNS}, ${TRIP_FIELDS.join(', ')}`

// Tingg checkout is added with the payment module; until then no payment link is returned.
export const toSummary = (booking) => ({
  ...Object.fromEntries(SUMMARY_FIELDS.map((field) => [field, booking[field]])),
  payment_url: null,
})

/** Save the customer's details on their profile and check any company they bill to. */
async function prepareCustomer(db, userId, customer) {
  const profile = unwrap(await db.from('profiles').select('*').eq('id', userId).maybeSingle())
  if (!profile) throw new AppError('FORBIDDEN', { message: 'Your account has no profile yet.' })
  if (customer.company_id && customer.company_id !== profile.company_id) {
    throw new AppError('FORBIDDEN', { message: 'You do not belong to that company.' })
  }
  const taken = unwrap(
    await db.from('profiles').select('id').eq('phone', customer.phone).neq('id', userId).limit(1),
  )
  if (taken.length > 0) throw fieldError('customer.phone', 'This phone number is already in use.')
  const { company_id: _billing, email: _signIn, ...details } = customer
  unwrap(await db.from('profiles').update(details).eq('id', userId))
}

// What the company needs to know of a renter before it lets them have a car.
const CAR_DETAILS = {
  date_of_birth: 'Enter your date of birth.',
  home_address: 'Enter where you live.',
  emergency_name: 'Name someone we can call for you.',
  emergency_phone: 'Enter their phone number.',
}

function assertCarDetails({ customer, destination, pickup_place: pickup }) {
  const missing = Object.keys(CAR_DETAILS).find((name) => !customer[name])
  if (missing) throw fieldError(`customer.${missing}`, CAR_DETAILS[missing])
  if (!destination) throw fieldError('destination', 'Say where you are going.')
  if (!pickup) throw fieldError('pickup_place', 'Say where you are renting from.')
}

// A particular car is confirmed at once or requested from its company; the database applies the age rule and saves
// the trip details.
const bookCar = (db, userId, input) =>
  db.rpc('book_car', {
    p_quote_id: input.quote_id,
    p_customer_id: userId,
    p_date_of_birth: input.customer.date_of_birth,
    p_destination: input.destination,
    p_pickup_place: input.pickup_place,
    p_wants_dropoff: input.wants_dropoff ?? false,
    p_wants_pickup: input.wants_pickup ?? false,
  })

// Any car of a class waits for payment or staff, and is held meanwhile.
const holdForClass = (db, userId, { quote_id: quoteId, customer }) =>
  db.rpc('create_booking_from_quote', {
    p_quote_id: quoteId,
    p_customer_id: userId,
    p_company_id: customer.company_id ?? null,
  })

// The live booking this renter already has for the quoted car and times, if any.
async function findSentBooking(db, userId, { vehicle_id: vehicleId, start_at: from, end_at: to }) {
  return unwrap(
    await db
      .from('bookings')
      .select(DETAIL_COLUMNS)
      .match({ customer_id: userId, vehicle_id: vehicleId, start_at: from, end_at: to })
      .in('status', ['requested', 'confirmed'])
      .maybeSingle(),
  )
}

/**
 * Turn an unexpired quote into a booking. Requires a signed-in customer. A car booking sent twice is refused by the
 * database, and the renter is given the booking the first one made.
 */
export async function createBooking({ user }, input) {
  return withServiceRole('create_booking', async (db) => {
    const quote = unwrap(
      await db
        .from('quotes')
        .select('vehicle_id, start_at, end_at')
        .eq('id', input.quote_id)
        .maybeSingle(),
    )
    if (!quote) throw new AppError('NOT_FOUND')
    // Checked before anything is saved: a request that cannot become a booking leaves the profile as it was.
    if (quote.vehicle_id) assertCarDetails(input)
    await prepareCustomer(db, user.id, input.customer)
    const book = quote.vehicle_id ? bookCar : holdForClass
    const result = await book(db, user.id, input)
    const sent = result.error && quote.vehicle_id && (await findSentBooking(db, user.id, quote))
    return toSummary(sent || unwrap(result))
  })
}

// A booking with news changed without the renter, who has not opened it since.
const withNews = ({ news, ...booking }) => ({
  ...toSummary(booking),
  has_news: Boolean(news?.length ?? news),
})

// The car and company of each booking, in one query for the whole page of them. Renters cannot read cars or
// companies, so they are read for them, only for bookings already found as the caller.
async function partiesByBooking(ids) {
  if (!ids.length) return new Map()
  const rows = await withServiceRole('read_booking_parties', async (admin) =>
    unwrap(await admin.from('bookings').select(`id, ${LIST_PARTIES}`).in('id', ids)),
  )
  return new Map(
    rows.map(({ id, vehicle, operator }) => [
      id,
      { car: vehicle, company: operator && { name: operator.business_name } },
    ]),
  )
}

// Splits a caller's bookings by whether anything is still ahead of them.
function whenFilter(query, when, now) {
  const over = `(${OVER_STATUSES.join(',')})`
  const at = now.toISOString()
  if (when === 'upcoming') return query.not('status', 'in', over).gte('end_at', at)
  if (when === 'past') return query.or(`status.in.${over},end_at.lt."${at}"`)
  return query
}

/** The caller's own bookings, newest first. Row Level Security limits the rows to theirs. */
export async function listBookings({ db }, { status, when, limit, cursor }) {
  const all = db.from('bookings').select(`${LIST_COLUMNS}, news:booking_news(booking_id)`)
  const query = whenFilter(status ? all.eq('status', status) : all, when, new Date())
  const page = await listPage(query, { limit, cursor })
  const parties = await partiesByBooking(page.data.map((booking) => booking.id))
  return {
    ...page,
    data: page.data.map((booking) => ({ ...withNews(booking), ...parties.get(booking.id) })),
  }
}

export async function markBookingSeen({ db }, id) {
  unwrap(await db.rpc('mark_booking_seen', { p_booking_id: id }))
  return { id }
}

const related = (db, { table, columns, bookingId }) =>
  db.from(table).select(columns).eq('booking_id', bookingId).order('created_at')

/** One booking with its timeline, documents (type and status only), delivery, and payments. */
export async function getBooking({ db }, id) {
  if (!z.uuid().safeParse(id).success) throw new AppError('NOT_FOUND')
  const booking = await findOne(db, { table: 'bookings', columns: DETAIL_COLUMNS, id })
  const [journey, documents, payments, deliveries, reviews] = await Promise.all([
    getJourney({ db }, id),
    related(db, {
      table: 'documents',
      columns: 'id, type, status, rejection_reason, file_confirmed_at',
      bookingId: id,
    }),
    related(db, {
      table: 'payments',
      columns: 'kind, method, amount_kes, status, paid_at',
      bookingId: id,
    }),
    related(db, {
      table: 'deliveries',
      columns: 'address, window_start, window_end, status',
      bookingId: id,
    }),
    related(db, { table: 'car_reviews', columns: 'rating, comment, created_at', bookingId: id }),
  ])
  return {
    ...toSummary(booking),
    ...Object.fromEntries(TRIP_FIELDS.map((field) => [field, booking[field]])),
    journey,
    documents: unwrap(documents),
    payments: unwrap(payments),
    review: unwrap(reviews)[0] ?? null,
    handover: { type: booking.handover_type, delivery: unwrap(deliveries)[0] ?? null },
  }
}

/** Release unpaid holds whose 30 minutes have passed. Returns how many bookings expired. */
export async function expireUnpaidBookings() {
  return withServiceRole(
    'expire_unpaid_bookings',
    async (db) =>
      unwrap(await db.rpc('expire_unpaid_bookings')) +
      unwrap(await db.rpc('expire_unanswered_requests')),
  )
}

// The number plate and the company's phone are shared once the hire is agreed (product pack section 25.3).
const AGREED = ['confirmed', 'ready', 'active', 'returned', 'closed']
const LIST_PARTIES =
  'vehicle:vehicles(id, make, model, year, photo_paths), operator:operators(business_name)'
const TRIP_PARTIES =
  'vehicle:vehicles(id, make, model, year, registration, photo_paths), ' +
  'operator:operators(business_name, phone)'

/**
 * A renter's trip: the booking, their car, and the company. Renters cannot read cars or companies, so those are read
 * for them, only after the booking itself was found as the caller.
 */
export async function getTrip(auth, id) {
  const booking = await getBooking(auth, id)
  const { vehicle, operator } = await withServiceRole('read_trip_parties', (admin) =>
    findOne(admin, { table: 'bookings', columns: TRIP_PARTIES, id }),
  )
  const isAgreed = AGREED.includes(booking.status)
  return {
    ...booking,
    car: vehicle && { ...vehicle, registration: isAgreed ? vehicle.registration : null },
    company: operator && {
      name: operator.business_name,
      phone: isAgreed ? operator.phone : null,
    },
  }
}
