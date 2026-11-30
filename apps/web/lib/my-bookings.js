import { MAX_LIMIT, bookingListResponseSchema, tripResponseSchema } from '@carvo/shared'
import { apiGet } from '@/lib/api'
import { getClasses, getVehicles } from '@/lib/catalogue'
import { carPath } from '@/lib/live-cars'
import { isBeforePickup, splitBookings, tripTasks } from '@/lib/trip'

// How many things are left before pickup on one booking, or null when that is not what it is waiting for.
async function tasksLeft(booking, token) {
  if (!booking || !isBeforePickup(booking.status)) return null
  const path = `/bookings/${encodeURIComponent(booking.id)}`
  const [trip, agreement] = await Promise.all([
    apiGet(path, { token, schema: tripResponseSchema }),
    apiGet(`${path}/agreement`, { token }),
  ])
  if (!trip.data) return null
  return tripTasks(trip.data, agreement.data).filter((task) => task.state !== 'done').length
}

const listOf = (token, query) =>
  apiGet('/bookings', { token, query, schema: bookingListResponseSchema })

// Every upcoming booking comes first in its own list, so an old one can never push it off the page. The past ones
// are a page at a time; `older` is the cursor for the next.
async function loadLists(token, older) {
  const [ahead, behind] = await Promise.all([
    listOf(token, { when: 'upcoming', limit: MAX_LIMIT }),
    listOf(token, { when: 'past', cursor: older }),
  ])
  return {
    list: [...(ahead.data ?? []), ...(behind.data ?? [])],
    error: ahead.error ?? behind.error,
    olderCursor: behind.meta?.next_cursor,
  }
}

/**
 * Everything My bookings shows, in a fixed number of calls however many bookings there are: the bookings split by when
 * they are, what is left to do on the next one, and the cars that can be booked now.
 */
export async function loadMyBookings(token, older) {
  const [{ list, error, olderCursor }, classes, vehicles] = await Promise.all([
    loadLists(token, older),
    getClasses(),
    getVehicles(),
  ])
  const split = splitBookings(list, new Date())
  const cars = vehicles.data ?? []
  return {
    ...split,
    error,
    olderCursor,
    isEmpty: !error && list.length === 0,
    left: await tasksLeft(split.next, token),
    names: new Map((classes.data ?? []).map((item) => [item.id, item.name])),
    againPaths: new Map(cars.map((car) => [car.id, carPath(car)])),
    cars,
  }
}
