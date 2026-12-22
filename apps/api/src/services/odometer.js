import { listPage } from '../lib/pagination.js'
import { insertOne } from './records.js'

// A car's mileage readings. The database keeps them unchanged and moves the car's mileage to the latest.
const COLUMNS = 'id, km, source, note, booking_id, created_at'

export const listReadings = (db, vehicleId, { limit, cursor }) =>
  listPage(db.from('odometer_readings').select(COLUMNS).eq('vehicle_id', vehicleId), {
    limit,
    cursor,
  })

export const addReading = (db, vehicleId, input) =>
  insertOne(db, {
    table: 'odometer_readings',
    columns: COLUMNS,
    values: {
      ...input,
      vehicle_id: vehicleId,
      source: 'manual',
    },
  })
