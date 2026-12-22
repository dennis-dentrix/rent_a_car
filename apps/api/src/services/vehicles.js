import { AppError } from '../lib/errors.js'
import { NEWEST, listPage } from '../lib/pagination.js'
import { removeStoredFiles } from '../lib/storage.js'
import { unwrap, withServiceRole } from '../lib/supabase.js'
import { findOne, insertOne, updateOne } from './records.js'

export const VEHICLE_DETAIL_COLUMNS =
  'seats, luggage_capacity, transmission, fuel_type, drive_type, engine_cc, colour, description, features, ' +
  'chauffeur_option, chauffeur_daily_kes, booking_mode'

const VEHICLE_COLUMNS =
  'id, registration, chassis_number, make, model, year, class_id, status, mileage_km, ' +
  `home_location_id, owner_id, daily_rate_kes, photo_paths, ${VEHICLE_DETAIL_COLUMNS}, created_at`
// The company that runs the car; the platform's own cars have none.
const WITH_COMPANY = `${VEHICLE_COLUMNS}, operator:operators(business_name)`
const toCar = ({ operator, ...car }) => ({ ...car, company: operator?.business_name ?? null })
const OWNER_SUMMARY = 'id, owner_type, full_name, phone, email, status'
const AGREEMENT_COLUMNS = 'id, owner_id, vehicle_id, commission_percent, starts_on, ends_on'
export const TRACKER_COLUMNS =
  'id, vehicle_id, provider, model, device_id, sim_number, installed_on, removed_on, status, ' +
  'subscription_expires_on, notes'

export const createVehicle = (db, input) =>
  insertOne(db, { table: 'vehicles', columns: VEHICLE_COLUMNS, values: input })

export const updateVehicle = (db, id, input) =>
  updateOne(db, { table: 'vehicles', columns: VEHICLE_COLUMNS, id, values: input })

/** Cars that are not deleted. */
export const liveVehicles = (query) => query.is('deleted_at', null)

export async function listVehicles(db, { limit, cursor }) {
  const query = liveVehicles(db.from('vehicles').select(WITH_COMPANY))
  const page = await listPage(query, { limit, cursor })
  return { ...page, data: page.data.map(toCar) }
}

/** Refuses the platform a change to a rental company's car. The database refuses it too; this says why. */
export async function assertPlatformCar(db, id) {
  const { company } = toCar(
    await findOne(db, { table: 'vehicles', columns: 'operator:operators(business_name)', id }),
  )
  if (company) {
    throw new AppError('FORBIDDEN', { message: `Only ${company} can change this car.` })
  }
}

const DELETED_ORDER = { ...NEWEST, column: 'deleted_at' }

/** Cars in the trash, last deleted first, each with the earliest time it is erased. A car with bookings or reports is hidden, never erased. */
export async function listDeletedVehicles(db, { limit, cursor }) {
  const page = await listPage(
    db.from('vehicles').select(`${VEHICLE_COLUMNS}, deleted_at`).not('deleted_at', 'is', null),
    { limit, cursor, order: DELETED_ORDER },
  )
  const days = unwrap(await db.rpc('deleted_retention_days'))
  const eraseAfter = (car) => new Date(Date.parse(car.deleted_at) + days * 86_400_000).toISOString()
  return { ...page, data: page.data.map((car) => ({ ...car, erase_after: eraseAfter(car) })) }
}

export const deleteVehicle = async (db, id) => {
  unwrap(await db.rpc('delete_vehicle', { p_vehicle_id: id }))
  return { id }
}

export const restoreVehicle = async (db, id) => {
  unwrap(await db.rpc('restore_vehicle', { p_vehicle_id: id }))
  return findOne(db, { table: 'vehicles', columns: VEHICLE_COLUMNS, id })
}

/** Erases cars deleted past the retention period, then removes their photos. Returns how many files went. */
export async function purgeDeletedVehicles() {
  const paths = await withServiceRole('purge_deleted_vehicles', async (db) =>
    unwrap(await db.rpc('purge_deleted_vehicles')),
  )
  if (paths.length) await removeStoredFiles(paths)
  return paths.length
}

/** A vehicle with its owner (when it is a partner vehicle), agreement, and trackers. */
export async function getVehicle(db, id) {
  const vehicle = toCar(await findOne(db, { table: 'vehicles', columns: WITH_COMPANY, id }))
  const [owner, agreements, trackers] = await Promise.all([
    vehicle.owner_id
      ? findOne(db, { table: 'vehicle_owners', columns: OWNER_SUMMARY, id: vehicle.owner_id })
      : null,
    db
      .from('ownership_agreements')
      .select(AGREEMENT_COLUMNS)
      .eq('vehicle_id', id)
      .order('starts_on'),
    db.from('vehicle_trackers').select(TRACKER_COLUMNS).eq('vehicle_id', id).order('created_at'),
  ])
  return {
    ...vehicle,
    is_partner_vehicle: vehicle.owner_id !== null,
    owner,
    agreements: unwrap(agreements),
    trackers: unwrap(trackers),
  }
}
