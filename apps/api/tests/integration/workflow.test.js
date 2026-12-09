import { describe, expect, it } from 'vitest'
import {
  actAs,
  actAsOwner,
  attempt,
  ids,
  insertDocument,
  insertInspection,
  insertInspectionFile,
  insertVerifiedDocuments,
  isBlocked,
  signInspection,
  tryTransition,
  withSeededTransaction,
} from './helpers.js'
import { opIds, seedOperators } from './operators-helpers.js'

const client = withSeededTransaction()

const errorOf = (result) => result.error?.message

const readyError = async () => errorOf(await tryTransition(client, ids.bookingA, 'ready'))

describe('status rules: documents', () => {
  it('stops a booking becoming ready before its documents are verified', async () => {
    expect(await readyError()).toBe('DOCUMENTS_NOT_VERIFIED')
  })

  it('lets it become ready once ID, licence, and agreement are verified', async () => {
    await insertVerifiedDocuments(client)
    expect((await tryTransition(client, ids.bookingA, 'ready')).error).toBeNull()
  })

  it('waits for every file sent for the booking, such as a second side', async () => {
    await insertVerifiedDocuments(client)
    await insertDocument(client, { booking: ids.bookingA, type: 'driving_licence' })
    expect(await readyError()).toBe('DOCUMENTS_NOT_VERIFIED')
  })

  it('needs the ID and licence verified, not only the agreement', async () => {
    await insertDocument(client, {
      booking: ids.bookingA,
      type: 'agreement',
      status: 'verified',
    })
    expect(errorOf(await tryTransition(client, ids.bookingA, 'ready'))).toBe(
      'DOCUMENTS_NOT_VERIFIED',
    )
  })
})

describe('status rules: inspections', () => {
  const readyBooking = async () => {
    await insertVerifiedDocuments(client)
    await tryTransition(client, ids.bookingA, 'ready')
  }

  it('needs a pickup inspection before the booking is active', async () => {
    await readyBooking()
    expect(errorOf(await tryTransition(client, ids.bookingA, 'active'))).toBe('INSPECTION_REQUIRED')
    await insertInspection(client, { type: 'pickup' })
    expect((await tryTransition(client, ids.bookingA, 'active')).error).toBeNull()
  })

  it('needs a return inspection before the booking is returned', async () => {
    await readyBooking()
    await insertInspection(client, { type: 'pickup' })
    await tryTransition(client, ids.bookingA, 'active')
    expect(errorOf(await tryTransition(client, ids.bookingA, 'returned'))).toBe(
      'INSPECTION_REQUIRED',
    )
    await insertInspection(client, { type: 'return' })
    expect((await tryTransition(client, ids.bookingA, 'returned')).error).toBeNull()
  })

  it('takes one pickup report and one return report for a booking, never a second', async () => {
    expect((await insertInspection(client, { type: 'pickup' })).error).toBeNull()
    expect((await insertInspection(client, { type: 'return' })).error).toBeNull()
    const second = await insertInspection(client, { type: 'pickup' })
    expect(second.error?.message).toBe('INSPECTION_EXISTS')
  })
})

describe('staff status changes', () => {
  const staffChange = (to, note = null, booking = ids.bookingA) =>
    attempt(client, 'select staff_transition_booking($1, $2, $3)', [booking, to, note])

  it('refuses a customer', async () => {
    await actAs(client, ids.custA)
    expect(errorOf(await staffChange('cancelled', 'changed my mind'))).toBe('FORBIDDEN')
  })

  it('needs a note to cancel', async () => {
    await actAs(client, ids.staff)
    expect(errorOf(await staffChange('cancelled'))).toBe('VALIDATION_FAILED')
  })

  it('records the staff member as the actor', async () => {
    await actAs(client, ids.staff)
    expect((await staffChange('cancelled', 'Customer called to cancel')).error).toBeNull()
    const { rows } = await client.query(
      'select actor_id, note from booking_status_events where booking_id = $1',
      [ids.bookingA],
    )
    expect(rows).toEqual([{ actor_id: ids.staff, note: 'Customer called to cancel' }])
  })

  it('writes the change to the audit log with who made it', async () => {
    await actAs(client, ids.staff)
    await staffChange('cancelled', 'Customer called to cancel')
    await client.query('reset role')
    const { rows } = await client.query(
      "select actor_id from audit_log where table_name = 'bookings' and row_id = $1 and action = 'UPDATE'",
      [ids.bookingA],
    )
    expect(rows.map((row) => row.actor_id)).toContain(ids.staff)
  })
})

describe('assigning a vehicle', () => {
  const assign = (vehicle, driver = null, booking = ids.bookingA) =>
    attempt(client, 'select assign_booking($1, $2, $3)', [booking, vehicle, driver])

  const addSpareVehicle = async () => {
    const { rows } = await client.query(
      "insert into vehicles (registration, chassis_number, class_id) values ('TEST 003A', 'FIXTURECHASSIS003', $1) returning id",
      [ids.cls],
    )
    return rows[0].id
  }

  it('moves a booking to a free vehicle of the same class', async () => {
    await actAs(client, ids.staff)
    await client.query('reset role')
    const spare = await addSpareVehicle()
    await actAs(client, ids.staff)
    expect((await assign(spare)).error).toBeNull()
  })

  it('refuses a vehicle that is booked for the same dates', async () => {
    await actAs(client, ids.staff)
    expect(errorOf(await assign(ids.veh2))).toBe('BOOKING_OVERLAP')
  })

  it('refuses a vehicle of a different class', async () => {
    await actAs(client, ids.staff)
    const prado = '77777777-7777-4777-8777-000000000003'
    expect(errorOf(await assign(prado))).toBe('VALIDATION_FAILED')
  })

  it('refuses a driver on an office pickup', async () => {
    await actAs(client, ids.staff)
    const driver = '88888888-8888-4888-8888-000000000001'
    expect(errorOf(await assign(ids.veh1, driver))).toBe('VALIDATION_FAILED')
  })

  it('refuses a customer', async () => {
    await actAs(client, ids.custA)
    expect((await assign(ids.veh1)).error).not.toBeNull()
  })
})

const recorded = async () => (await insertInspection(client)).rows[0].id
const correct = (id) =>
  attempt(client, "select amend_inspection($1, $2, $3, '{}', '[]')", [
    id,
    ids.staff,
    JSON.stringify({ fuel_level: 'half', mileage_km: 1100, damage_noted: false }),
  ])

describe('a report is corrected until both sides have signed it', () => {
  it('takes a correction, removing the one signature given and logging the new mileage', async () => {
    const id = await recorded()
    await signInspection(client, id, ['operator'])
    expect((await correct(id)).error).toBeNull()
    const { rows } = await client.query(
      `select fuel_level, revision,
         (select count(*)::int from inspection_signatures where handover_record_id = h.id) as signatures,
         (select mileage_km from vehicles where id = h.vehicle_id) as car_km
       from handover_records h where id = $1`,
      [id],
    )
    expect(rows[0]).toEqual({ fuel_level: 'half', revision: 2, signatures: 0, car_km: 1100 })
  })

  it('refuses every change once both have signed', async () => {
    const id = await recorded()
    await signInspection(client, id)
    expect(errorOf(await correct(id))).toBe('INSPECTION_SIGNED')
    expect(errorOf(await insertInspectionFile(client, id))).toBe('INSPECTION_SIGNED')
    const removed = await attempt(client, 'delete from inspection_signatures')
    expect(errorOf(removed)).toBe('INSPECTION_SIGNED')
  })

  it('refuses a signature given for the words as they were before a correction', async () => {
    const id = await recorded()
    await correct(id)
    const stale = await attempt(
      client,
      `insert into inspection_signatures (handover_record_id, party, signer_id, signed_name, method, report_sha256)
       values ($1, 'operator', $2, 'Test Signer', 'account', 'fixture')`,
      [id, ids.staff],
    )
    expect(errorOf(stale)).toBe('CONFLICT')
  })
})

describe('the company copy of a signed agreement', () => {
  const asCompany = async (sql) => {
    await actAs(client, opIds.userA)
    return attempt(client, sql, [opIds.bookingA])
  }
  const files = async () =>
    (await asCompany('select type from operator_agreement_files($1)')).rows?.map((row) => row.type)
  const signedWithIdentity = async () => {
    await seedOperators(client)
    await insertVerifiedDocuments(client, { booking: opIds.bookingA })
  }

  it('carries the ID and licence, and logs that they were read', async () => {
    await signedWithIdentity()
    const [first, ...identity] = await files()
    expect(first).toBe('agreement')
    expect(new Set(identity)).toEqual(new Set(['national_id', 'driving_licence']))
    await actAsOwner(client)
    const { rows } = await client.query('select count(*)::int as reads from document_access_log')
    expect(rows[0].reads).toBe(identity.length)
  })

  it('leaves them out once the hire is off, and is refused to another company', async () => {
    await signedWithIdentity()
    await asCompany("select operator_move_booking($1, 'cancelled', 'Car broke down')")
    expect(await files()).toEqual(['agreement'])
    await actAs(client, opIds.userB)
    const other = await attempt(client, 'select * from operator_agreement_files($1)', [
      opIds.bookingA,
    ])
    expect(errorOf(other)).toBe('NOT_FOUND')
  })
})

describe('a company’s signature on agreements', () => {
  const sign = (signer, operator) =>
    attempt(
      client,
      "insert into operator_signatures (operator_id, signer_id, signed_name, terms_version) values ($1, $2, 'Signer', 'v')",
      [operator, signer],
    )

  it('is given only by the company itself, and never rewritten', async () => {
    await seedOperators(client)
    await actAs(client, opIds.userA)
    expect((await sign(opIds.userA, opIds.opA)).error).toBeNull()
    expect(isBlocked(await sign(opIds.userA, opIds.opB))).toBe(true)
    const rewrite = "update operator_signatures set signed_name = 'Other'"
    expect(isBlocked(await attempt(client, rewrite))).toBe(true)
  })
})
