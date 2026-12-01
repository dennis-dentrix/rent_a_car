import { CANCEL_REASONS } from '@carvo/shared'

const LATE = 'Late cancellation. '

/** The line kept with a cancellation, which the company reads: late first, then the reason and the renter's words. */
export function cancellationNote({ reason_code: code, note }, isLate) {
  const reason = [CANCEL_REASONS[code], note].filter(Boolean).join(': ')
  return isLate ? `${LATE}${reason}` : reason
}

/** A renter's kept line read back as { code, isLate }. `code` is null where no listed reason was given. */
export function readCancellationNote(line) {
  const isLate = Boolean(line?.startsWith(LATE))
  const reason = (isLate ? line.slice(LATE.length) : line) ?? ''
  const found = Object.entries(CANCEL_REASONS).find(
    ([, label]) => reason === label || reason.startsWith(`${label}: `),
  )
  return { code: found?.[0] ?? null, isLate }
}

const isCancelledBy = (row, who) => row.is_cancelled && row.cancelled_by === who
const isLateByRenter = (row) =>
  isCancelledBy(row, 'renter') && readCancellationNote(row.note).isLate
const count = (rows, test) => rows.filter(test).length

const weekFigures = (week, rows) => ({
  week,
  confirmed: rows.length,
  cancelled: count(rows, (row) => row.is_cancelled),
  by_renter: count(rows, (row) => isCancelledBy(row, 'renter')),
  by_company: count(rows, (row) => isCancelledBy(row, 'company')),
  late: count(rows, isLateByRenter),
  no_shows: count(rows, (row) => row.is_no_show),
})

// Renters' listed reasons with how often each was given, the most common first.
function reasonCounts(rows) {
  const codes = rows
    .filter((row) => isCancelledBy(row, 'renter'))
    .map((row) => readCancellationNote(row.note).code)
    .filter(Boolean)
  return Object.entries(Object.groupBy(codes, (code) => code))
    .map(([code, list]) => ({ code, count: list.length }))
    .sort((a, b) => b.count - a.count)
}

/**
 * A company's figures from its bookings, one row each. Weeks count confirmed bookings, newest first; a request the
 * renter withdrew before it was confirmed is counted apart.
 */
export function outcomeFigures(rows) {
  const confirmed = rows.filter((row) => row.was_confirmed)
  return {
    weeks: Object.entries(Object.groupBy(confirmed, (row) => row.week))
      .sort(([a], [b]) => b.localeCompare(a))
      .map(([week, list]) => weekFigures(week, list)),
    withdrawn: count(rows, (row) => !row.was_confirmed && isCancelledBy(row, 'renter')),
    reasons: reasonCounts(rows),
  }
}
