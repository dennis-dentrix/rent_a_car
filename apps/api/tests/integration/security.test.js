import { beforeEach, describe, expect, it } from 'vitest'
import { actAs, attempt, ids, insertInspectionFile, withSeededTransaction } from './helpers.js'
import { opIds, seedOperators } from './operators-helpers.js'

// What the database refuses even when the API is bypassed with the public key.
const INSUFFICIENT_PRIVILEGE = '42501'

const client = withSeededTransaction()

describe('public views', () => {
  it('can be read but never written by a visitor or a signed-in user', async () => {
    const { rows } = await client.query(
      `select viewname, role from pg_views, unnest(array['anon', 'authenticated']) role
       where schemaname = 'public'
         and has_table_privilege(role, format('public.%I', viewname), 'insert, update, delete')`,
    )
    expect(rows).toEqual([])
  })
})

describe('a profile’s protected fields', () => {
  const set = (assignment) =>
    attempt(client, `update profiles set ${assignment} where id = $1`, [ids.custA])

  beforeEach(() => actAs(client, ids.custA))

  it.each([
    ['email', "email = 'someone.else@example.invalid'"],
    ['date of birth', "date_of_birth = '1980-01-01'"],
    ['closed-account date', 'deleted_at = now()'],
  ])('refuses an owner changing their %s', async (_name, assignment) => {
    expect((await set(assignment)).error?.code).toBe(INSUFFICIENT_PRIVILEGE)
  })

  it('lets an owner change their name', async () => {
    expect((await set("full_name = 'New Name'")).rowCount).toBe(1)
  })
})

describe('a second factor', () => {
  beforeEach(() =>
    client.query(
      `insert into auth.mfa_factors (id, user_id, factor_type, status, created_at, updated_at)
       values (gen_random_uuid(), $1, 'totp', 'verified', now(), now())`,
      [ids.staff],
    ),
  )

  it.each([
    ['only a password', 'aal1', 0],
    ['the code too', 'aal2', 2],
  ])('shows staff who used %s the right bookings', async (_name, aal, count) => {
    await actAs(client, ids.staff, { aal })
    const seen = await attempt(client, 'select id from bookings where id in ($1, $2)', [
      ids.bookingA,
      ids.bookingB,
    ])
    expect(seen.rowCount).toBe(count)
  })
})

describe('confirming an upload', () => {
  it('refuses a file the server never checked', async () => {
    await client.query('update documents set file_confirmed_at = null where id = $1', [ids.docA])
    await actAs(client, ids.custA)
    const result = await attempt(client, 'select confirm_document($1)', [ids.docA])
    expect(result.error?.message).toContain('VALIDATION_FAILED')
  })
})

describe('a flood of enquiries', () => {
  it('stops taking them from one email address after five in an hour', async () => {
    const send = () =>
      attempt(
        client,
        "insert into enquiries (source, name, email) values ('form', 'A', 'Flood@example.invalid')",
      )
    for (let sent = 0; sent < 5; sent += 1) expect((await send()).error).toBeNull()
    expect((await send()).error?.message).toContain('RATE_LIMITED')
  })
})

describe('an inspection file', () => {
  beforeEach(async () => {
    await seedOperators(client)
    await actAs(client, opIds.userA)
  })

  it('attaches only files from the booking’s own folder to an inspection', async () => {
    const record = await client.query(
      "insert into handover_records (booking_id, type, vehicle_id, recorded_at) values ($1, 'pickup', $2, now()) returning id",
      [opIds.bookingA, opIds.vehA],
    )
    const attach = (path) => insertInspectionFile(client, record.rows[0].id, { path })
    expect((await attach(`documents/${ids.custA}/id.pdf`)).error?.message).toContain(
      'VALIDATION_FAILED',
    )
    expect((await attach(`inspections/${opIds.bookingA}/front.jpg`)).error).toBeNull()
  })
})

describe('a renter’s contacts', () => {
  beforeEach(() => seedOperators(client))

  const askFor = async (status) => {
    await client.query("select set_config('app.via_transition', 'on', true)")
    await client.query('update bookings set status = $2 where id = $1', [opIds.bookingA, status])
  }
  const readAs = async (user) => {
    await actAs(client, user)
    const profile = await attempt(client, 'select phone from profiles where id = $1', [ids.custA])
    const named = await attempt(client, 'select renter_name(b) from bookings b where b.id = $1', [
      opIds.bookingA,
    ])
    return [profile.rowCount, named.rows[0]?.renter_name ?? null]
  }

  it.each(['requested', 'declined', 'cancelled'])(
    'stay private, name apart, while a hire is only %s',
    async (status) => {
      await askFor(status)
      expect(await readAs(opIds.userA)).toEqual([0, 'Customer A'])
    },
  )

  it('are shared with the company once the hire is confirmed, and with no other', async () => {
    expect(await readAs(opIds.userA)).toEqual([1, 'Customer A'])
    expect(await readAs(opIds.userB)).toEqual([0, null])
  })
})
