import { assertStartNotInPast } from '../domain/stay-start.js'
import { listPage } from '../lib/pagination.js'
import { unwrap, withServiceRole } from '../lib/supabase.js'
import { calculateStay } from './pricing.js'
import { findOne } from './records.js'
import { VEHICLE_ORDERS, narrowCars } from './vehicle-search.js'

const COLUMNS =
  'id, class_id, make, model, year, seats, luggage_capacity, transmission, fuel_type, drive_type, engine_cc, ' +
  'colour, description, features, chauffeur_option, photo_paths, operator_name, daily_rate_kes, chauffeur_daily_kes, ' +
  'booking_mode, offers_dropoff, offers_pickup, created_at'

// Each car with its class in place of the class id. One query for any number of cars; a class that is not public is
// not named.
async function withClasses(db, cars) {
  const ids = [...new Set(cars.map((car) => car.class_id))]
  const found = unwrap(
    await db
      .from('vehicle_classes')
      .select('id, name, slug, seats')
      .in('id', ids)
      .eq('is_public', true),
  )
  const classes = new Map(found.map((entry) => [entry.id, entry]))
  return cars.map(({ class_id: classId, ...car }) => ({
    ...car,
    class: classes.get(classId) ?? null,
  }))
}

// What a view holds for each car, as a Map of car id to the rest of its row. One query for any number of cars.
async function byCar(db, view, ids) {
  const rows = unwrap(await db.from(view).select('*').in('vehicle_id', ids))
  return new Map(rows.map(({ vehicle_id: id, ...rest }) => [id, rest]))
}

// Each car with its class, its company's pinned place and page address, and what renters rated it, where there are any.
async function shownCars(db, cars) {
  const ids = cars.map((car) => car.id)
  const [classed, pins, ratings, companies] = await Promise.all([
    withClasses(db, cars),
    byCar(db, 'public_car_pins', ids),
    byCar(db, 'public_car_ratings', ids),
    byCar(db, 'public_company_cars', ids),
  ])
  return classed.map((car) => ({
    ...car,
    pin: pins.get(car.id) ?? null,
    rating: ratings.get(car.id) ?? null,
    company_slug: companies.get(car.id)?.company_slug ?? null,
  }))
}

// Settings are not readable by guests, so this one rule is read for them.
const minimumHire = () =>
  withServiceRole('read_minimum_hire', async (admin) =>
    unwrap(await admin.from('settings').select('value').eq('key', 'minimum_hire_days').single()),
  )

// With dates, each car carries what the stay costs. One that cannot be hired the chosen way carries no total.
async function withStayTotals(cars, { from, to, with_chauffeur: withChauffeur }) {
  const { value: minimumDays } = await minimumHire()
  const stay = { startAt: from, endAt: to, minimumDays, withChauffeur }
  return cars.map((car) => ({ ...car, ...calculateStay(car, stay) }))
}

/** The cars renters may see, newest first or by price. With dates, only the free ones, each with its total. */
export async function listPublicVehicles(db, { limit, cursor, sort = 'newest', ...search }) {
  const { from, to, with_chauffeur: withChauffeur, ...filters } = search
  const stay = { from, to, with_chauffeur: withChauffeur }
  if (from) assertStartNotInPast('from', from)
  const cars = from
    ? db.rpc('free_cars', { p_start: from, p_end: to }).select(COLUMNS)
    : db.from('public_vehicles').select(COLUMNS)
  const { query } = await narrowCars(db, cars, filters)
  const page = await listPage(query, { limit, cursor, order: VEHICLE_ORDERS[sort] })
  const shown = await shownCars(db, page.data)
  return { ...page, data: stay.from ? await withStayTotals(shown, stay) : shown }
}

const isFree = async (db, id, { from, to }) =>
  !unwrap(await db.rpc('vehicle_is_booked', { p_vehicle_id: id, p_start: from, p_end: to }))

/** One car renters may see, with its stay when dates are given. A car that is not listed is not found. */
export async function getPublicVehicle(db, id, stay) {
  if (stay.from) assertStartNotInPast('from', stay.from)
  const [car] = await shownCars(db, [await findOne(db, 'public_vehicles', COLUMNS, id)])
  const rules = unwrap(await db.rpc('car_rules', { p_vehicle_id: id }))
  if (!stay.from) return { ...car, rules }
  const [[priced], free] = await Promise.all([withStayTotals([car], stay), isFree(db, id, stay)])
  return { ...priced, rules, is_free: free }
}
