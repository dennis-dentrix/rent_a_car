import { MAX_SAVED_CARS } from '@carvo/shared'

// The cars a visitor saved, kept in a cookie on their device so the server can show them. Newest first.
export const SAVED_COOKIE = 'saved_cars'
export const MAX_SAVED = MAX_SAVED_CARS

const CAR_ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/

/** The car ids in the cookie's value. Anything else in it is ignored. */
export const readSaved = (value) =>
  String(value ?? '')
    .split('.')
    .filter((id) => CAR_ID.test(id))
    .slice(0, MAX_SAVED)

/** The list after saving a car, or taking a saved one away. The oldest gives way when the list is full. */
export const toggledSaved = (saved, carId) =>
  saved.includes(carId) ? saved.filter((id) => id !== carId) : [carId, ...saved].slice(0, MAX_SAVED)

const YEAR_SECONDS = 365 * 24 * 60 * 60

export const savedCookie = (saved) =>
  `${SAVED_COOKIE}=${saved.join('.')}; Path=/; Max-Age=${YEAR_SECONDS}; SameSite=Lax`
