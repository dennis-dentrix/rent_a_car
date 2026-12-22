import { assertStartNotInPast } from '../domain/stay-start.js'
import { listPage } from '../lib/pagination.js'
import { unwrap, withServiceRole } from '../lib/supabase.js'
import { SECURITY_DEPOSIT_SETTINGS, calculateStay, securityDepositKes } from './pricing.js'
import { findOne, loadSettings } from './records.js'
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

// Guests cannot read settings, and a class may be hidden from them, so what a stay is priced with is read for them.
const stayRules = (classIds) =>
  withServiceRole('read_stay_rules', async (admin) => {
    const [settings, classes] = await Promise.all([
      loadSettings(admin, ['minimum_hire_days', ...SECURITY_DEPOSIT_SETTINGS]),
      admin
        .from('vehicle_classes')
        .select('id, security_deposit_enabled, security_deposit_kes')
        .in('id', classIds),
    ])
    return { settings, classes: new Map(unwrap(classes).map((cls) => [cls.id, cls])) }
  })

// With dates, each car carries what the stay costs and the deposit held for it. One that cannot be hired the chosen
// way carries neither. `rows` are the same cars as read, which still name their class.
async function withStayTotals(cars, rows, { from, to, with_chauffeur: withChauffeur }) {
  const classOf = new Map(rows.map((row) => [row.id, row.class_id]))
  const { settings, classes } = await stayRules([...new Set(classOf.values())])
  const minimumDays = settings.minimum_hire_days
  const stay = { startAt: from, endAt: to, minimumDays, withChauffeur }
  return cars.map((car) => {
    const priced = calculateStay(car, stay)
    if (!priced) return car
    const cls = classes.get(classOf.get(car.id))
    const deposit = securityDepositKes(priced.total_kes, { cls, settings })
    return { ...car, ...priced, security_deposit_kes: deposit }
  })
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
  return { ...page, data: from ? await withStayTotals(shown, page.data, stay) : shown }
}

const isFree = async (db, id, { from, to }) =>
  !unwrap(await db.rpc('vehicle_is_booked', { p_vehicle_id: id, p_start: from, p_end: to }))

/** One car renters may see, with its stay when dates are given. A car that is not listed is not found. */
export async function getPublicVehicle(db, id, stay) {
  if (stay.from) assertStartNotInPast('from', stay.from)
  const row = await findOne(db, { table: 'public_vehicles', columns: COLUMNS, id })
  const [car] = await shownCars(db, [row])
  const rules = unwrap(await db.rpc('car_rules', { p_vehicle_id: id }))
  if (!stay.from) return { ...car, rules }
  const [[priced], free] = await Promise.all([
    withStayTotals([car], [row], stay),
    isFree(db, id, stay),
  ])
  return { ...priced, rules, is_free: free }
}
