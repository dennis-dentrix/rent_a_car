import { describe, expect, it } from 'vitest'
import { admin, signUpCustomer, start, withApi } from './api-client.js'

// The admin's pages about rental companies. The figures themselves are tested in admin-companies.test.js.
withApi()

const pendingCompany = async (name) => {
  const { token } = await signUpCustomer()
  return (await start(token, name)).body.data.id
}

describe("the admin's view of the companies", () => {
  it('finds a company by part of its name, says what it has not given, and counts by status', async () => {
    const id = await pendingCompany('API Fleet Searchable')
    const found = await admin('GET', '/admin/operators?q=searchab')
    expect(found.body.data).toEqual([
      expect.objectContaining({ id, missing_details: expect.arrayContaining(['KRA PIN']) }),
    ])
    const summary = await admin('GET', '/admin/operators/summary')
    expect(summary.body.data.pending).toBeGreaterThan(0)
  })

  it("gathers one company's team, cars, bookings, services, and history", async () => {
    const id = await pendingCompany('API Fleet Record')
    const { body } = await admin('GET', `/admin/operators/${id}`)
    expect(body.data).toMatchObject({
      status: 'pending',
      team: [expect.objectContaining({ id: body.data.owner_user_id })],
      cars: [],
      bookings: [],
      services: [],
      history: [expect.objectContaining({ status: 'pending' })],
    })
  })
})
