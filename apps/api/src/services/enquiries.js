import { AppError } from '../lib/errors.js'
import { listPage } from '../lib/pagination.js'
import { unwrap, withServiceRole } from '../lib/supabase.js'
import { findOne, insertOne, updateOne } from './records.js'

const ENQUIRY_COLUMNS =
  'id, source, name, phone, email, message, class_id, vehicle_id, start_at, end_at, ' +
  'customer_id, converted_booking_id, handled_by, closed_at, created_at'

/** A visitor's enquiry. Visitors cannot read or write the table, so it is saved with the service role. */
export const createPublicEnquiry = (input) =>
  withServiceRole('create_enquiry', (admin) =>
    insertOne(admin, { table: 'enquiries', columns: 'id', values: { ...input, source: 'form' } }),
  )

/** An enquiry staff log from a WhatsApp message or a call. */
export const createStaffEnquiry = ({ db, user }, input) =>
  insertOne(db, {
    table: 'enquiries',
    columns: ENQUIRY_COLUMNS,
    values: { ...input, handled_by: user.id },
  })

// What one enquiry is about, in words: the class, the car with its company, and what has been answered.
const ENQUIRY_DETAIL_COLUMNS = `${ENQUIRY_COLUMNS}, car_class:vehicle_classes(name), vehicle:vehicles(registration, make, model, year, operator:operators(business_name)), replies:enquiry_replies(id, body, created_at, author:profiles(full_name))`

const PERSON_COLUMNS = 'id, full_name, role, operator:operators!operator_id(business_name, status)'
const OFFERED_BOOKINGS = 5

/** The account with the enquiry's email (or, with no email, its phone), and its newest bookings. Null if none. */
async function findEnquirer(db, { email, phone }) {
  if (!email && !phone) return null
  const [column, value] = email ? ['email', email.toLowerCase()] : ['phone', phone]
  const query = db.from('profiles').select(PERSON_COLUMNS).eq(column, value)
  const [person] = unwrap(await query.is('deleted_at', null).limit(1))
  if (!person) return null
  const bookings = unwrap(
    await db
      .from('bookings')
      .select('id, reference, status, start_at')
      .eq('customer_id', person.id)
      .order('created_at', { ascending: false })
      .order('id', { ascending: false })
      .limit(OFFERED_BOOKINGS),
  )
  return { ...person, bookings }
}

export async function getEnquiry({ db }, id) {
  const query = db.from('enquiries').select(ENQUIRY_DETAIL_COLUMNS).eq('id', id)
  const enquiry = unwrap(
    await query.order('created_at', { referencedTable: 'enquiry_replies' }).maybeSingle(),
  )
  if (!enquiry) throw new AppError('NOT_FOUND')
  return { ...enquiry, person: await findEnquirer(db, enquiry) }
}

/** Keep the answer; the database queues it to the enquiry's email address in the same step. */
export async function replyToEnquiry({ db, user }, id, { body }) {
  await findOne(db, { table: 'enquiries', columns: 'id', id })
  return insertOne(db, {
    table: 'enquiry_replies',
    columns: 'id, body, created_at',
    values: {
      enquiry_id: id,
      author_id: user.id,
      body,
    },
  })
}

const FILTERS = {
  open: (query) => query.is('converted_booking_id', null).is('closed_at', null),
  converted: (query) => query.not('converted_booking_id', 'is', null),
  closed: (query) => query.not('closed_at', 'is', null),
}

export function listEnquiries({ db }, { status, limit, cursor }) {
  const query = db.from('enquiries').select(ENQUIRY_COLUMNS)
  return listPage(FILTERS[status]?.(query) ?? query, { limit, cursor })
}

/** An enquiry that exists and has not been turned into a booking yet. */
export async function findOpenEnquiry(db, id) {
  const enquiry = await findOne(db, { table: 'enquiries', columns: 'id, converted_booking_id', id })
  if (enquiry.converted_booking_id) {
    throw new AppError('CONFLICT', { message: 'That enquiry already became a booking.' })
  }
  return enquiry
}

export const markEnquiryConverted = (db, id, { bookingId, customerId, staffId }) =>
  updateOne(db, {
    table: 'enquiries',
    columns: 'id, converted_booking_id',
    id,
    values: {
      converted_booking_id: bookingId,
      customer_id: customerId,
      handled_by: staffId,
    },
  })

async function connectBooking({ db, user }, id, bookingId) {
  await findOpenEnquiry(db, id)
  const booking = await findOne(db, {
    table: 'bookings',
    columns: 'id, customer_id',
    id: bookingId,
  })
  return markEnquiryConverted(db, id, {
    bookingId,
    customerId: booking.customer_id,
    staffId: user.id,
  })
}

async function setClosed({ db, user }, id, isClosed) {
  await findOpenEnquiry(db, id)
  return updateOne(db, {
    table: 'enquiries',
    columns: 'id',
    id,
    values: {
      closed_at: isClosed ? new Date().toISOString() : null,
      handled_by: user.id,
    },
  })
}

/** Connect an enquiry to a booking, or close or reopen it. One that became a booking stays as it is. */
export const updateEnquiry = (auth, id, { booking_id: bookingId, is_closed: isClosed }) =>
  bookingId ? connectBooking(auth, id, bookingId) : setClosed(auth, id, isClosed)
