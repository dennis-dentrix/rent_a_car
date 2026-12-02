import { beforeEach, describe, expect, it } from 'vitest'
import { actAs, attempt, isBlocked, withSeededTransaction } from './helpers.js'
import { opIds, seedOperators } from './operators-helpers.js'

const client = withSeededTransaction()
beforeEach(() => seedOperators(client))

describe('what a guest sees of a company', () => {
  const seenAsGuest = async () => {
    await actAs(client, null)
    return (await client.query('select * from public_companies')).rows
  }

  it('is a page for each approved company with listed cars, and none of its private details', async () => {
    await client.query('update vehicles set daily_rate_kes = 5000 where operator_id is not null')
    await client.query("update operators set status = 'suspended' where id = $1", [opIds.opB])
    const rows = await seenAsGuest()
    expect(rows.map((row) => [row.slug, row.car_count])).toEqual([['operator-a', 1]])
    const columns = Object.keys(rows[0]).sort().join()
    expect(columns).toBe(
      'about,business_name,car_count,created_at,id,latitude,logo_path,longitude,services,slug',
    )
  })

  it('includes its own words and its services, in the order renters see services elsewhere', async () => {
    await client.query('update vehicles set daily_rate_kes = 5000 where id = $1', [opIds.vehA])
    await client.query("update operators set about = 'Cars for town.' where id = $1", [opIds.opA])
    await client.query(
      "insert into operator_services (operator_id, service_id) values ($1, 'wedding_car'), ($1, 'self_drive')",
      [opIds.opA],
    )
    expect(await seenAsGuest()).toMatchObject([
      { about: 'Cars for town.', services: ['self_drive', 'wedding_car'] },
    ])
  })
})

describe('what a company writes about itself', () => {
  const setLogo = (operatorId, path) =>
    attempt(client, 'update operators set logo_path = $2 where id = $1', [operatorId, path])

  beforeEach(() => actAs(client, opIds.userA))

  it('keeps its logo in its own folder, so it cannot point at another company’s file', async () => {
    expect((await setLogo(opIds.opA, `logos/${opIds.opA}/a.png`)).error).toBeNull()
    expect(isBlocked(await setLogo(opIds.opA, `logos/${opIds.opB}/a.png`))).toBe(true)
  })

  it('is kept to a page’s worth, and may not be empty text', async () => {
    const setAbout = (about) =>
      attempt(client, 'update operators set about = $2 where id = $1', [opIds.opA, about])
    expect((await setAbout('x'.repeat(1500))).error).toBeNull()
    expect(isBlocked(await setAbout('x'.repeat(1501)))).toBe(true)
    expect(isBlocked(await setAbout(''))).toBe(true)
  })
})
