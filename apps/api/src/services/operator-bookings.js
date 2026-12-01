import { unwrap } from '../lib/supabase.js'
import { openFile } from './documents.js'
import { getStaffBooking, listStaffBookings } from './staff-bookings.js'

// What a rental company does with its own bookings. Each call acts as the signed-in person, and the database function
// behind it first finds the booking as theirs.

// The database decides what a company may know of a renter, so their bookings read the same way as staff's.
export const getCompanyBooking = getStaffBooking
export const listCompanyBookings = listStaffBookings

/** Accept or decline a renter's request. Accepting fails if the car has since been taken for those dates. */
export async function answerRequest(auth, id, { accept, reason }) {
  unwrap(
    await auth.db.rpc('answer_request', {
      p_booking_id: id,
      p_accept: accept,
      p_reason: reason ?? null,
    }),
  )
  return getCompanyBooking(auth, id)
}

/** The booking after a move to its next status, or a cancellation with its reason. */
export async function moveBooking(auth, id, { to_status: to, note }) {
  unwrap(
    await auth.db.rpc('operator_move_booking', {
      p_booking_id: id,
      p_to: to,
      p_note: note ?? null,
    }),
  )
  return getCompanyBooking(auth, id)
}

export const listRenterDocuments = async ({ db }, id) =>
  unwrap(await db.rpc('operator_documents', { p_booking_id: id }))

/** A link to the renter's ID or licence that works for ten minutes. The database logs who asked and why first. */
export async function openRenterDocument({ db }, { bookingId, documentId, reason }) {
  const [file] = unwrap(
    await db.rpc('operator_open_document', {
      p_booking_id: bookingId,
      p_document_id: documentId,
      p_reason: reason,
    }),
  )
  return openFile(file)
}

export async function reviewRenterDocument(auth, { bookingId, documentId }, review) {
  unwrap(
    await auth.db.rpc('operator_review_document', {
      p_booking_id: bookingId,
      p_document_id: documentId,
      p_status: review.status,
      p_reason: review.rejection_reason ?? null,
    }),
  )
  return listRenterDocuments(auth, bookingId)
}

export async function recordPayment(auth, id, payment) {
  unwrap(
    await auth.db.rpc('record_handover_payment', {
      p_booking_id: id,
      p_method: payment.method,
      p_amount_kes: payment.amount_kes,
      p_reference: payment.reference ?? null,
    }),
  )
  return getCompanyBooking(auth, id)
}
