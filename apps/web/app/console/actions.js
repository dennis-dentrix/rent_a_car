'use server'

import { revalidatePath } from 'next/cache'
import { adminSend } from '@/lib/admin-send'

/** Serve or stop serving one of the platform's airports or airstrips. Resolves true when the server kept the change. */
export async function setAirportServedAction(id, isServed) {
  const result = await adminSend('PUT', `/operator/airports/${encodeURIComponent(id)}`, {
    is_served: isServed,
  })
  return !result.error
}

/** Replaces the set of services the company offers. Resolves true when the server kept it. */
export async function setServicesAction(serviceIds) {
  const result = await adminSend('PUT', '/operator/services', { services: serviceIds })
  if (result.error) return false
  revalidatePath('/console')
  return true
}

/** Switches drop-off or pick-up on or off. Resolves true when the server kept it. */
export async function setHandoverAction(name, isOn) {
  const result = await adminSend('PATCH', '/operator/company', { [name]: isOn })
  if (result.error) return false
  revalidatePath('/console/company')
  return true
}

// The company's logo. Each step answers { data } or { error }, as the upload helper expects.
/** A link the browser can send the logo to. */
export async function requestLogoUploadAction(declaration) {
  return adminSend('POST', '/operator/company/logo-upload', declaration)
}

/** Makes the file that was just sent the company's logo. */
export async function setLogoAction(logo) {
  const result = await adminSend('PUT', '/operator/company/logo', logo)
  if (!result.error) revalidatePath('/console/company')
  return result
}

/** Takes the logo away. */
export async function removeLogoAction() {
  const result = await adminSend('DELETE', '/operator/company/logo')
  if (!result.error) revalidatePath('/console/company')
  return result
}

// One tap on a booking. Resolves true when the server kept it, so the button can say when it did not.
async function tap(bookingId, path, body) {
  const result = await adminSend(
    'POST',
    `/operator/bookings/${encodeURIComponent(bookingId)}/${path}`,
    body,
  )
  revalidatePath(`/console/bookings/${bookingId}`)
  return !result.error
}

export async function recordMilestoneAction(bookingId, step) {
  return tap(bookingId, 'milestones', { step })
}

export async function markNoShowAction(bookingId) {
  return tap(bookingId, 'no-show')
}

/** Pins where the company is, or removes the pin with null. */
export async function setPinAction(pin) {
  const body = pin ?? { latitude: null, longitude: null }
  const result = await adminSend('PATCH', '/operator/company', body)
  if (!result.error) revalidatePath('/console/company')
  return result
}

/** Where a suggested place is: { data: { latitude, longitude } } or { error }. */
export async function findPlaceAction(placeId) {
  return adminSend('GET', `/operator/map-places/${encodeURIComponent(placeId)}`)
}

export async function signCompanyAgreementAction(signature) {
  const result = await adminSend('POST', '/operator/company/signature', signature)
  if (!result.error) revalidatePath('/console/company')
  return result
}
