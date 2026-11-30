import { formatShortDate, formatTime, nairobiDate } from '@carvo/shared'
import { addDays, countDays } from '@/lib/calendar'
import { DEFAULT_PICKUP_TIME, TIME_VALUES } from '@/lib/stay-times'

const day = (iso) => formatShortDate(`${iso}T12:00:00+03:00`)

/** "Tue 1 Dec – Fri 4 Dec", "Tue 1 Dec" for a single day, or "" when there are no dates. */
export function formatStayRange({ start, end }) {
  if (start && end && end !== start) return `${day(start)} – ${day(end)}`
  return start ? day(start) : ''
}

/**
 * The days a hire is charged for, as the server counts them: whole 24-hour periods, so returning later in the day than
 * the pickup adds one. The company's minimum can still raise it.
 */
export function hireDays({ start, end, startTime, endTime }) {
  const nights = countDays(start, end ?? start) - 1
  return Math.max(1, nights + (endTime > startTime ? 1 : 0))
}

/** A new pickup time, which the return time follows unless the renter has set it apart. */
export const pickupTimeChange = ({ startTime, endTime }, time) => ({
  startTime: time,
  ...(endTime === startTime ? { endTime: time } : {}),
})

// A pickup cannot be chosen in the past. Days and times are Nairobi's; "now" is passed in.

/** The pickup times still open on a day. */
export function openTimes(day, now) {
  const today = nairobiDate(now)
  if (day !== today) return day > today ? TIME_VALUES : []
  const time = formatTime(now)
  return TIME_VALUES.filter((value) => value > time)
}

/** The first day that still has a pickup time. */
export function earliestDay(now) {
  const today = nairobiDate(now)
  return openTimes(today, now).length ? today : addDays(today, 1)
}

export const hasPassed = ({ start, startTime = DEFAULT_PICKUP_TIME }, now) => {
  if (!start) return false
  const today = nairobiDate(now)
  return start < today || (start === today && startTime <= formatTime(now))
}

/**
 * The stay as it can still be booked: a pickup that has passed moves to the next open time, on the next open day if
 * need be. A return time that was following the pickup time keeps following it.
 */
export function stayFromNow(stay, now) {
  if (!hasPassed(stay, now)) return stay
  const first = earliestDay(now)
  const start = stay.start > first ? stay.start : first
  const open = openTimes(start, now)
  // The renter's own time if that day still has it, otherwise the first one that day does.
  const pickup = open.includes(stay.startTime) ? stay.startTime : open[0]
  const follows = stay.endTime === stay.startTime
  return {
    ...stay,
    start,
    end: stay.end && stay.end < start ? start : stay.end,
    startTime: pickup,
    endTime: follows ? pickup : stay.endTime,
  }
}
