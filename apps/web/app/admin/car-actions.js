'use server'

import { revalidatePath } from 'next/cache'
import { copy } from '@/copy/en'
import { adminSend } from '@/lib/admin-send'

// Changes made to one car from its page, for the admin and for an operator: the same calls, on the API of whoever is asking (`scope`). The API
// decides whose cars the signed-in person may change.
const AREAS = {
  admin: { api: '/admin', pages: '/admin/vehicles' },
  console: { api: '/operator', pages: '/console/fleet' },
}

const send = (method, { scope, vehicleId }, { path, body }) =>
  adminSend(method, `${AREAS[scope].api}/vehicles/${encodeURIComponent(vehicleId)}/${path}`, body)

async function change(method, car, request) {
  const result = await send(method, car, request)
  if (!result.error) revalidatePath(`${AREAS[car.scope].pages}/${car.vehicleId}`)
  return result
}

export async function requestPhotoUploadAction(car, declaration) {
  return send('POST', car, { path: 'photo-uploads', body: declaration })
}

export async function addPhotoAction(car, photo) {
  return change('POST', car, { path: 'photos', body: photo })
}

export async function removePhotoAction(car, storagePath) {
  return change('DELETE', car, { path: 'photos', body: { storage_path: storagePath } })
}

const carUrl = ({ scope, vehicleId }) =>
  `${AREAS[scope].api}/vehicles/${encodeURIComponent(vehicleId)}`

/** Moves a car to the deleted cars, where it can be restored for 30 days. */
export async function deleteCarAction(car) {
  const result = await adminSend('DELETE', carUrl(car))
  if (!result.error) revalidatePath(AREAS[car.scope].pages)
  return result
}

/** Brings a deleted car back as it was. */
export async function restoreCarAction(car) {
  const result = await adminSend('POST', `${carUrl(car)}/restore`)
  if (!result.error) revalidatePath(AREAS[car.scope].pages)
  return result
}

/** Gives a car its own price per day, or takes it away (null) so the class rate applies. */
export async function setCarRateAction(car, dailyRate) {
  const { api, pages } = AREAS[car.scope]
  const result = await adminSend('PATCH', `${api}/vehicles/${encodeURIComponent(car.vehicleId)}`, {
    daily_rate_kes: dailyRate,
  })
  if (!result.error) revalidatePath(`${pages}/${car.vehicleId}`)
  return result
}

/** Adds a mileage reading entered by hand. */
export async function addReadingAction(_state, formData) {
  const car = {
    scope: String(formData.get('scope')),
    vehicleId: String(formData.get('vehicle_id')),
  }
  const values = { km: formData.get('km'), note: formData.get('note') }
  if (!AREAS[car.scope]) return { error: copy.errors.offline, values }
  const note = String(values.note ?? '').trim()
  const body = { km: Number(values.km), ...(note ? { note } : {}) }
  const result = await change('POST', car, { path: 'odometer', body })
  return result.error ? { error: result.error, values } : { status: 'saved', at: Date.now() }
}
