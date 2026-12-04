import { beforeEach, describe, expect, it } from 'vitest'
import { actAs, actAsOwner, attempt, ids, insertBooking, withSeededTransaction } from './helpers.js'
import { opIds, seedOperators } from './operators-helpers.js'

// The platform watches a company's bookings and processes only those no company runs.
const client = withSeededTransaction()
beforeEach(() => seedOperators(client))

const move = (booking) =>
  attempt(client, "select staff_transition_booking($1, 'cancelled', 'Checked')", [booking])
const refusalOf = async (work) => (await work).error?.message

describe.each([
  ['an admin', ids.admin],
  ['staff', ids.staff],
])("%s and a rental company's booking", (_name, person) => {
  beforeEach(() => actAs(client, person))

  it('can be read', async () => {
    const { rows } = await client.query('select id from bookings where id = $1', [opIds.bookingA])
    expect(rows).toHaveLength(1)
  })

  it('cannot be moved, changed, or run', async () => {
    expect(await refusalOf(move(opIds.bookingA))).toContain('FORBIDDEN')
    const swap = 'update bookings set vehicle_id = $2 where id = $1'
    expect((await attempt(client, swap, [opIds.bookingA, ids.veh1])).rowCount).toBe(0)
    const prepare = "select record_milestone($1, 'car_prepared')"
    expect(await refusalOf(attempt(client, prepare, [opIds.bookingA]))).toContain('NOT_FOUND')
  })

  it('leaves a booking no company runs as it was', async () => {
    expect((await move(ids.bookingA)).error).toBeNull()
  })
})

describe('a company confirming a booking that waits for payment', () => {
  const confirm = (note) =>
    attempt(client, "select operator_move_booking($1, 'confirmed', $2)", [WAITING, note])

  const WAITING = '00000000-0000-4000-8000-000000000804'
  beforeEach(async () => {
    await insertBooking(client, {
      id: WAITING,
      reference: 'OA3',
      customer: ids.custA,
      vehicle: opIds.vehA,
      start: '2027-01-10',
      end: '2027-01-12',
      status: 'pending_payment',
    })
    await actAs(client, opIds.userA)
  })

  it('needs a note, then confirms', async () => {
    expect(await refusalOf(confirm(null))).toContain('VALIDATION_FAILED')
    expect((await confirm('Paid by M-PESA')).error).toBeNull()
  })

  it("does not confirm a renter's request this way", async () => {
    await actAsOwner(client)
    await client.query("select transition_booking($1, 'requested', $2, null)", [WAITING, ids.custA])
    await actAs(client, opIds.userA)
    expect(await refusalOf(confirm('Paid'))).toContain('INVALID_STATUS_TRANSITION')
  })
})

describe("a renter's documents", () => {
  const verify = () =>
    attempt(client, "update documents set status = 'verified' where id = $1", [ids.docA])
  const makeCompanyDocument = () =>
    client.query('update documents set booking_id = $2, owner_id = $3 where id = $1', [
      ids.docA,
      opIds.bookingA,
      ids.custA,
    ])

  it("are not the platform's to check on a company's booking", async () => {
    await makeCompanyDocument()
    await actAs(client, ids.admin)
    expect((await verify()).rowCount).toBe(0)
  })

  it('are checked by the platform where no company runs the booking', async () => {
    await actAs(client, ids.admin)
    expect((await verify()).rowCount).toBe(1)
  })
})
