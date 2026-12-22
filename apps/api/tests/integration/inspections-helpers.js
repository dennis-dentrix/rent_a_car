import {
  IDS,
  accounts,
  approveCompany,
  bookNewQuote,
  call,
  mine,
  putFile,
  realPng,
  signUpCustomer,
} from './api-client.js'
import { moveOntoCar } from './helpers.js'

// What the inspection tests share: a report body, and a rental company with a renter's booking on its car.
export const report = (bookingId, files, overrides = {}) => ({
  booking_id: bookingId,
  type: 'pickup',
  fuel_level: 'full',
  mileage_km: 12000,
  condition_notes: 'Small scratch on the rear bumper.',
  damage_noted: true,
  files,
  ...overrides,
})

export const newBookingId = async () => (await bookNewQuote()).body.data.id

// A rental company with one car, and a renter's booking moved onto that car: what a handover needs.
export async function companyHandover(name) {
  const renter = await signUpCustomer('API Company Owner')
  const operator = renter.token
  await call('POST', '/me/operator', { body: { business_name: name }, token: operator })
  const company = await asCompany(operator)('GET', '/company')
  await approveCompany(operator, company.body.data.id)
  const car = await asCompany(operator)('POST', '/vehicles', {
    registration: `API-${name.slice(-6)}`,
    chassis_number: `API-CHASSIS-${name.slice(-6)}`,
    class_id: IDS.SEDAN,
  })
  const bookingId = await newBookingId()
  await moveOntoCar(bookingId, car.body.data.id)
  return { operator, bookingId }
}

export const asCompany = mine
export const asRenterAs =
  (token = accounts.customer) =>
  (method, path, body) =>
    call(method, `/renter${path}`, { body, token })
export const asRenter = (method, path, body) => asRenterAs()(method, path, body)

export async function companyPhotos({ operator, bookingId }, count) {
  const files = Array.from({ length: count }, () => ({
    kind: 'photo',
    content_type: 'image/png',
    size_bytes: realPng(64, 48).length,
  }))
  const path = `/bookings/${bookingId}/inspection-uploads`
  const links = (await asCompany(operator)('POST', path, { files })).body.data
  await Promise.all(links.map((link) => putFile(link, realPng(64, 48))))
  return links.map((link, index) => ({ storage_path: link.storage_path, ...files[index] }))
}

// A recorded pickup report, ready to sign.
export async function recorded(name) {
  const setup = await companyHandover(name)
  const files = await companyPhotos(setup, 4)
  const body = report(setup.bookingId, files, { checklist: { tyres: 'ok', lights: 'issue' } })
  const created = await asCompany(setup.operator)('POST', '/inspections', body)
  const read = await asCompany(setup.operator)('GET', `/inspections/${created.body.data.id}`)
  return { ...setup, files, id: created.body.data.id, sha: read.body.data.report_sha256 }
}

export const signature = (sha, name = 'Test Signer') => ({
  signed_name: name,
  signature_image: realPng().toString('base64'),
  report_sha256: sha,
})
