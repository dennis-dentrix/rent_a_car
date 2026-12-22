import { findOne, insertOne, updateOne } from './records.js'
import { TRACKER_COLUMNS } from './vehicles.js'

/** Record a tracker fitted to a vehicle. Only one tracker per vehicle can be active. */
export async function addTracker(db, vehicleId, input) {
  await findOne(db, { table: 'vehicles', columns: 'id', id: vehicleId })
  return insertOne(db, {
    table: 'vehicle_trackers',
    columns: TRACKER_COLUMNS,
    values: { vehicle_id: vehicleId, ...input },
  })
}

export const updateTracker = (db, id, input) =>
  updateOne(db, { table: 'vehicle_trackers', columns: TRACKER_COLUMNS, id, values: input })
