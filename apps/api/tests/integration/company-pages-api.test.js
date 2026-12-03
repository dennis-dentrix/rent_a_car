import { describe, expect, it } from 'vitest'
import {
  accounts,
  call,
  errorOf,
  get,
  mine,
  newOperator,
  putFile,
  sampleFile,
  vehicle,
  withApi,
} from './api-client.js'

withApi()

// The page as a guest sees it, found through the public list.
const pageOf = async (name) => {
  const { slug } = (await get('/companies?limit=100')).body.data.find(
    (item) => item.business_name === name,
  )
  return (await get(`/companies/${slug}`)).body.data
}

// A logo sent to storage, ready to be saved as the company's.
const uploadedLogo = async (token) => {
  const file = sampleFile('image/png', 4096)
  const declared = { content_type: 'image/png', size_bytes: file.length }
  const link = (await mine(token, 'POST', '/company/logo-upload', declared)).body.data
  await putFile(link, file)
  return { ...declared, storage_path: link.storage_path }
}

describe('a company page', () => {
  it('gives a company a page with its cars, each car carrying the address of that page', async () => {
    const token = await newOperator('API Page Company')
    const car = await mine(token, 'POST', '/vehicles', {
      ...vehicle('PAGE-1'),
      daily_rate_kes: 6000,
    })
    const page = await pageOf('API Page Company')
    expect(page.cars.map((item) => [item.id, item.company_slug])).toEqual([
      [car.body.data.id, page.slug],
    ])
    expect(errorOf(await get('/companies/no-such-company'))).toEqual([404, 'NOT_FOUND'])
  }, 20_000)
})

describe('what a company says on its page', () => {
  it('shows what the company says about itself, its logo, and its services, and only its own logo', async () => {
    const [token, other] = [await newOperator('API Profile Co'), await newOperator('API Other Co')]
    await mine(token, 'POST', '/vehicles', { ...vehicle('PROF-1'), daily_rate_kes: 6000 })
    await mine(token, 'PUT', '/services', { services: ['airport_transfer', 'self_drive'] })
    const about = 'A family-run company with cars for town and for the coast.'
    await mine(token, 'PATCH', '/company', { about })
    const logo = await uploadedLogo(token)
    expect(errorOf(await mine(other, 'PUT', '/company/logo', logo))[1]).toBe('VALIDATION_FAILED')
    await mine(token, 'PUT', '/company/logo', logo)
    expect(await pageOf('API Profile Co')).toMatchObject({
      about,
      logo_path: logo.storage_path,
      services: ['self_drive', 'airport_transfer'],
    })
    await mine(token, 'DELETE', '/company/logo')
    expect((await pageOf('API Profile Co')).logo_path).toBeNull()
  }, 20_000)
})

describe('reporting a picture', () => {
  const asAdmin = (method, path, body) => call(method, path, { body, token: accounts.admin })

  it('takes a visitor’s report, which an admin alone sees and acts on', async () => {
    const token = await newOperator('API Reported Co')
    await mine(token, 'POST', '/vehicles', { ...vehicle('REP-1'), daily_rate_kes: 6000 })
    const logo = await uploadedLogo(token)
    await mine(token, 'PUT', '/company/logo', logo)
    const report = { path: logo.storage_path, reason: 'offensive' }
    expect((await call('POST', '/picture-reports', { body: report })).status).toBe(201)
    const staffList = await call('GET', '/admin/picture-reports', { token: accounts.staff })
    expect(staffList.status).toBe(403)
    const listed = (await asAdmin('GET', '/admin/picture-reports')).body.data
    const { id } = listed.find((item) => item.path === logo.storage_path)
    const decided = await asAdmin('POST', `/admin/picture-reports/${id}/decide`, { remove: true })
    expect(decided.body.data).toEqual({ id, status: 'removed' })
    expect((await pageOf('API Reported Co')).logo_path).toBeNull()
  }, 20_000)
})
