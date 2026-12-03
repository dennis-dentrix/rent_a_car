import { createHash } from 'node:crypto'
import { describeFile } from '../lib/storage.js'
import { unwrap } from '../lib/supabase.js'

const RECORD =
  'id, booking_id, vehicle_id, type, fuel_level, mileage_km, condition_notes, damage_noted, checklist, recorded_at, revision, ' +
  'booking:bookings(reference, start_at, end_at, customer_id, operator_id, terms, ' +
  'customer:profiles(full_name, email, phone)), vehicle:vehicles(registration, make, model, year, colour)'

// The rules the renter booked under. An older booking has none saved, so the car's rules as they are now stand in.
async function loadPolicy(admin, { vehicle_id: vehicleId, booking }) {
  if (booking.terms) return booking.terms
  return unwrap(await admin.rpc('car_rules', { p_vehicle_id: vehicleId }))
}

const loadCompany = async (admin, id) =>
  id
    ? unwrap(await admin.from('operators').select('business_name, phone').eq('id', id).single())
    : null

/**
 * Everything an inspection report says, read with the service role after the caller's right to see it was checked:
 * the record, its booking, car, company, rules, files, signatures, and the sealed copy if there is one.
 */
export async function loadReport(admin, recordId) {
  const record = unwrap(
    await admin.from('handover_records').select(RECORD).eq('id', recordId).single(),
  )
  const [company, policy, files, signatures, seal] = await Promise.all([
    loadCompany(admin, record.booking.operator_id),
    loadPolicy(admin, record),
    admin
      .from('inspection_files')
      .select('id, kind, label, caption, storage_path, content_type, size_bytes')
      .eq('handover_record_id', recordId)
      .order('storage_path'),
    admin
      .from('inspection_signatures')
      .select('party, signed_name, method, signature_path, report_sha256, signed_at')
      .eq('handover_record_id', recordId)
      .order('signed_at'),
    admin.from('inspection_reports').select('*').eq('handover_record_id', recordId).maybeSingle(),
  ])
  return {
    record,
    company,
    policy,
    files: unwrap(files),
    signatures: unwrap(signatures),
    seal: unwrap(seal),
  }
}

/**
 * The report's fingerprint: a SHA-256 of what was recorded and of the stored version of every photo. A different
 * word, figure, or picture gives a different fingerprint. The company's rules are not part of what was inspected.
 */
export async function fingerprint({ record, files }) {
  const versions = await Promise.all(files.map((file) => describeFile(file.storage_path)))
  const content = [
    record.id,
    record.booking.reference,
    record.vehicle.registration,
    record.type,
    record.fuel_level,
    record.mileage_km,
    record.condition_notes,
    record.damage_noted,
    Object.entries(record.checklist ?? {}).sort(([a], [b]) => a.localeCompare(b)),
    new Date(record.recorded_at).toISOString(),
    files.map((file, index) => [file.storage_path, file.size_bytes, versions[index]]),
  ]
  return createHash('sha256').update(JSON.stringify(content)).digest('hex')
}
