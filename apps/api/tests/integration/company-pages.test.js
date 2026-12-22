import { beforeEach, describe, expect, it } from 'vitest'
import { actAs, actAsOwner, attempt, ids, isBlocked, withSeededTransaction } from './helpers.js'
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
      'about,business_name,car_count,cover_paths,created_at,id,latitude,logo_path,longitude,services,slug',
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

  it('shows the first photo of its cars for the list, and none for a car without one', async () => {
    await client.query('update vehicles set daily_rate_kes = 5000 where id = $1', [opIds.vehA])
    expect(await seenAsGuest()).toMatchObject([{ cover_paths: [] }])
    await actAs(client, opIds.userA)
    const [front, back] = ['front', 'back'].map((name) => `vehicles/${opIds.vehA}/${name}.jpg`)
    await client.query('update vehicles set photo_paths = $2 where id = $1', [
      opIds.vehA,
      [front, back],
    ])
    expect(await seenAsGuest()).toMatchObject([{ cover_paths: [front] }])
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

describe('a reported picture', () => {
  const photo = `vehicles/${opIds.vehA}/11111111-1111-4111-8111-111111111111.jpg`
  const report = (path) => attempt(client, "select report_picture($1, 'offensive', null)", [path])
  const remove = () =>
    attempt(
      client,
      'select decide_picture_report((select id from picture_reports where path = $1), true)',
      [photo],
    )
  beforeEach(async () => {
    await client.query('update vehicles set photo_paths = array[$1] where id = $2', [
      photo,
      opIds.vehA,
    ])
    await actAs(client, null)
  })

  it('is taken from a visitor once, and only for a picture the site shows', async () => {
    expect((await report(photo)).error).toBeNull()
    expect((await report(photo)).error).toBeNull()
    expect((await report(photo.replace('1111', '2222'))).error?.message).toBe('NOT_FOUND')
    await actAsOwner(client)
    expect((await client.query('select id from picture_reports')).rows).toHaveLength(1)
  })

  it('is decided by an admin alone: removing it takes it off the car and tells the company', async () => {
    await report(photo)
    await actAs(client, opIds.userA)
    expect((await remove()).error?.message).toBe('FORBIDDEN')
    await actAs(client, ids.admin)
    expect((await remove()).error).toBeNull()
    await actAsOwner(client)
    const { rows } = await client.query(
      `select cardinality(photo_paths) as photos,
         (select count(*)::int from notifications where kind = 'picture_removed') as told
       from vehicles where id = $1`,
      [opIds.vehA],
    )
    expect(rows[0]).toEqual({ photos: 0, told: 1 })
  })
})
