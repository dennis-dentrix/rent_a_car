import { CUSTOMER_DOCUMENT_TYPES, OVER_STATUSES, nairobiDate } from '@carvo/shared'
import { copy } from '@/copy/en'
import { countDays } from '@/lib/calendar'

// Every file still standing for a document. One whose upload failed never arrived, and a replaced one is history.
const standing = (documents, type) =>
  documents.filter(
    (entry) => entry.type === type && entry.file_confirmed_at && entry.status !== 'replaced',
  )

// Done only when every file standing is accepted; one refused file asks for another.
function documentTask(documents, type) {
  const files = standing(documents, type)
  const refused = files.find((file) => file.status === 'rejected')
  let state = files.every((file) => file.status === 'verified') ? 'done' : 'checking'
  if (refused) state = 'rejected'
  if (!files.length) state = 'todo'
  return { key: type, state, reason: refused?.rejection_reason ?? null }
}

/** What the renter still has to do before pickup, each with how far it has got. */
export const tripTasks = ({ documents }, agreement) => [
  ...CUSTOMER_DOCUMENT_TYPES.map((type) => documentTask(documents, type)),
  ...(agreement ? [{ key: 'agreement', state: agreement.signature ? 'done' : 'todo' }] : []),
]

/** A booking that is over, whichever way, so the renter may want the car again. */
export const isOver = (status) => OVER_STATUSES.includes(status)

/** Preparing for a hire only makes sense before the car is collected. */
export const isBeforePickup = (status) => ['confirmed', 'ready'].includes(status)

// What the renter is waiting for at each stage: collecting the car, or bringing it back.
const NEXT_MOMENT = {
  requested: ['pickup', 'start_at'],
  confirmed: ['pickup', 'start_at'],
  ready: ['pickup', 'start_at'],
  active: ['return', 'end_at'],
}

/** "Pickup in 3 days", "Return today", or null when nothing is ahead. Days are Nairobi's; "now" is passed in. */
export function countdown(booking, now) {
  const [what, column] = NEXT_MOMENT[booking.status] ?? []
  if (!what) return null
  const today = nairobiDate(now)
  const day = nairobiDate(booking[column])
  if (day < today) return null
  return copy.trip.countdown[what](countDays(today, day) - 1)
}

const stamp = (at) => new Date(at).toISOString().replace(/[-:]|\.\d{3}/g, '')
const escaped = (text) => String(text).replace(/[\\;,]/g, '\\$&')

/** A calendar file for the hire, as a link the device opens in its own calendar. */
export function calendarLink(booking, car) {
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Booking//EN',
    'BEGIN:VEVENT',
    `UID:${booking.reference}`,
    `DTSTAMP:${stamp(booking.start_at)}`,
    `DTSTART:${stamp(booking.start_at)}`,
    `DTEND:${stamp(booking.end_at)}`,
    `SUMMARY:${escaped(copy.trip.event(car, booking.reference))}`,
    ...(booking.pickup_place ? [`LOCATION:${escaped(booking.pickup_place)}`] : []),
    'END:VEVENT',
    'END:VCALENDAR',
  ]
  return `data:text/calendar;charset=utf-8,${encodeURIComponent(lines.join('\r\n'))}`
}

const startsAt = (booking) => new Date(booking.start_at).getTime()

/**
 * A renter's bookings as they need them: the `next` one, the others still `upcoming` (soonest first), and the `past`
 * ones (latest first), which are over or whose end has gone by.
 */
export function splitBookings(bookings, now) {
  const isAhead = (booking) => !isOver(booking.status) && new Date(booking.end_at) >= now
  const [next = null, ...upcoming] = bookings
    .filter(isAhead)
    .sort((a, b) => startsAt(a) - startsAt(b))
  const past = bookings.filter((entry) => !isAhead(entry)).sort((a, b) => startsAt(b) - startsAt(a))
  return { next, upcoming, past }
}
