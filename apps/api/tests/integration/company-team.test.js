import { beforeEach, describe, expect, it } from 'vitest'
import { actAs, attempt, ids, withSeededTransaction } from './helpers.js'
import { opIds, seedOperators } from './operators-helpers.js'

// A rental company's team: who is added, and what only the owner does.
const client = withSeededTransaction()
beforeEach(() => seedOperators(client))

const idsOf = async (sql) => (await client.query(sql)).rows.map((row) => row.id)

const NEWCOMER = '00000000-0000-4000-8000-000000000621'
// A new account that was invited by email and has not accepted yet.
const insertInvitation = (id) =>
  client.query('insert into auth.users (id, email, invited_at) values ($1, $2, now())', [
    id,
    `${id}@example.invalid`,
  ])
const addMember = (owner, user) =>
  attempt(client, 'select add_company_member($1, $2)', [owner, user])
const setAccess = (user, isActive) =>
  attempt(client, 'select set_company_member_access($1, $2)', [user, isActive])
const refusalOf = async (work) => (await work).error?.message

describe("adding to a company's team", () => {
  beforeEach(() => insertInvitation(NEWCOMER))

  it('makes the first person the owner, and an invited person a member', async () => {
    expect((await addMember(opIds.userA, NEWCOMER)).error).toBeNull()
    await actAs(client, NEWCOMER)
    expect(await idsOf('select id from vehicles')).toEqual([opIds.vehA])
    const team = (await client.query('select id, is_owner, is_invite_pending from company_team()'))
      .rows
    expect(team).toEqual(
      expect.arrayContaining([
        { id: opIds.userA, is_owner: true, is_invite_pending: true },
        { id: NEWCOMER, is_owner: false, is_invite_pending: true },
      ]),
    )
  })

  it('refuses an account that was not just invited', async () => {
    expect(await refusalOf(addMember(opIds.userA, ids.custA))).toContain('CONFLICT')
    expect(await refusalOf(addMember(opIds.userA, opIds.userB))).toContain('CONFLICT')
  })

  it('refuses a company that is not approved, and a full team', async () => {
    await client.query("update settings set value = '0' where key = 'company_team_limit'")
    expect(await refusalOf(addMember(opIds.userA, NEWCOMER))).toContain('TEAM_FULL')
    await client.query("update operators set status = 'suspended' where id = $1", [opIds.opA])
    expect(await refusalOf(addMember(opIds.userA, NEWCOMER))).toContain('FORBIDDEN')
  })

  it('cannot be called by a signed-in person', async () => {
    await actAs(client, opIds.userA)
    expect((await addMember(opIds.userA, NEWCOMER)).error).not.toBeNull()
  })
})

const joinTeamA = async () => {
  await insertInvitation(NEWCOMER)
  await addMember(opIds.userA, NEWCOMER)
}

const rename = () =>
  attempt(client, "update operators set business_name = 'Renamed' where id = $1", [opIds.opA])
const sign = (signer) =>
  attempt(
    client,
    `insert into operator_signatures (operator_id, signer_id, signed_name, terms_version)
     values ($1, $2, 'A Signer', 'v1')`,
    [opIds.opA, signer],
  )

describe('what only the owner of a company does', () => {
  beforeEach(joinTeamA)

  it('lets a member change contact details only: no legal details, signature, or team', async () => {
    await actAs(client, NEWCOMER)
    const contact = await attempt(client, "update operators set address = 'New' where id = $1", [
      opIds.opA,
    ])
    expect(contact.rowCount).toBe(1)
    expect(await refusalOf(rename())).toContain('FORBIDDEN')
    expect((await sign(NEWCOMER)).error).not.toBeNull()
    expect(await refusalOf(addMember(NEWCOMER, ids.ghost))).toBeDefined()
    expect(await refusalOf(setAccess(opIds.userA, false))).toContain('FORBIDDEN')
  })

  it('lets the owner do both', async () => {
    await actAs(client, opIds.userA)
    expect((await rename()).rowCount).toBe(1)
    expect((await sign(opIds.userA)).error).toBeNull()
  })
})

describe("switching a company's people off", () => {
  beforeEach(joinTeamA)

  it('lets the owner switch a member off, who then sees nothing', async () => {
    await actAs(client, opIds.userA)
    expect((await setAccess(NEWCOMER, false)).error).toBeNull()
    await actAs(client, NEWCOMER)
    expect(await idsOf('select id from vehicles')).toEqual([])
  })

  it('keeps the owner from themselves and from another company', async () => {
    await actAs(client, opIds.userA)
    expect(await refusalOf(setAccess(opIds.userA, false))).toContain('FORBIDDEN')
    expect(await refusalOf(setAccess(opIds.userB, false))).toContain('NOT_FOUND')
  })
})
