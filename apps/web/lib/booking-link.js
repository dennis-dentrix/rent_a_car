const BOOKING_PATH = /^\/book\/([0-9a-f-]{36})(\?.*)?$/

/** The car and choices behind a "continue to" address, when it leads to a booking page; otherwise null. */
export function bookingLink(next) {
  const [, carId, query = ''] = BOOKING_PATH.exec(next ?? '') ?? []
  return carId ? { carId, query: Object.fromEntries(new URLSearchParams(query)) } : null
}
