import { beforeEach, describe, expect, it } from 'vitest'
import { actAs, actAsOwner, ids, insertBooking, withSeededTransaction } from './helpers.js'
import { opIds, seedOperators } from './operators-helpers.js'

// What the admin sees about each rental company: the figures, and when its standing changed.
const client = withSeededTransaction()
beforeEach(() => seedOperators(client))

const figuresOf = async (id) =>
  (await client.query('select * from admin_companies where id = $1', [id])).rows[0]

// Company A has finished one hire, which its renter rated, and has cancelled another itself.
const PAST = '00000000-0000-4000-8000-000000000803'
async function seedHistory() {
  await insertBooking(client, {
    id: PAST,
    reference: 'OA2',
    customer: ids.custA,
    vehicle: opIds.vehA,
    start: '2026-10-01',
    end: '2026-10-03',
    status: 'closed',
  })
  await client.query(
    'insert into car_reviews (booking_id, vehicle_id, customer_id, rating) values ($1, $2, $3, 4)',
    [PAST, opIds.vehA, ids.custA],
  )
  await client.query(
    "insert into booking_status_events (booking_id, from_status, to_status, actor_id) values ($1, 'confirmed', 'cancelled', $2)",
    [opIds.bookingA, opIds.userA],
  )
}

describe('the company figures', () => {
  it('counts the fleet, hires, cancellations, ratings, and team of each company', async () => {
    await seedHistory()
    await actAs(client, ids.admin)
    expect(await figuresOf(opIds.opA)).toMatchObject({
      cars_total: 1,
      cars_active: 1,
      bookings_total: 2,
      bookings_open: 1,
      hires_completed: 1,
      completed_kes: '10000',
      company_cancellations: 1,
      rating_count: 1,
      rating_average: 4,
      team_size: 1,
      has_signed_agreement: false,
    })
    expect(await figuresOf(opIds.opB)).toMatchObject({ bookings_open: 1, rating_average: null })
  })

  it('shows a company no other company, and a guest nothing', async () => {
    await actAs(client, opIds.userA)
    expect(await figuresOf(opIds.opB)).toBeUndefined()
    await actAs(client, null)
    await expect(figuresOf(opIds.opA)).rejects.toThrow('permission denied')
  })
})

describe("a company's status history", () => {
  const history = async () =>
    (
      await client.query(
        'select status, reason from operator_status_history where operator_id = $1 and status = $2',
        [opIds.opA, 'suspended'],
      )
    ).rows

  it('keeps each change of standing with its reason, and not other edits', async () => {
    await actAsOwner(client)
    await client.query(
      "update operators set status = 'suspended', status_reason = 'Papers lapsed' where id = $1",
      [opIds.opA],
    )
    await client.query("update operators set phone = '+254700000009' where id = $1", [opIds.opA])
    await actAs(client, ids.admin)
    expect(await history()).toEqual([{ status: 'suspended', reason: 'Papers lapsed' }])
  })
})
