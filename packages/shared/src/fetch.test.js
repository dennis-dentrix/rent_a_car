import { createServer } from 'node:http'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { fetchWithin, fetchWithinBudget } from './fetch.js'

// Answers at once on /quick, and never on any other path.
const server = createServer((request, response) => {
  if (request.url === '/quick') response.end('ok')
})
let address
beforeAll(async () => {
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
  address = `http://127.0.0.1:${server.address().port}`
})
afterAll(() => server.closeAllConnections() || server.close())

describe('a fetch with a time limit', () => {
  it('hands on an answer that comes in time', async () => {
    expect((await fetchWithin(1000)(`${address}/quick`)).status).toBe(200)
  })

  it('answers "timed out" for a service that says nothing', async () => {
    expect((await fetchWithin(30)(`${address}/stuck`)).status).toBe(408)
  })

  it("still fails when the caller's own signal stops it", async () => {
    const stopped = fetchWithin(1000)(`${address}/stuck`, { signal: AbortSignal.abort() })
    await expect(stopped).rejects.toThrow()
  })

  it('gives every request its own limit, or all of them one budget', async () => {
    const each = fetchWithin(200)
    const together = fetchWithinBudget(200)
    for (const request of [each, together]) await request(`${address}/stuck`)
    expect((await each(`${address}/quick`)).status).toBe(200)
    expect((await together(`${address}/quick`)).status).toBe(408)
  })
})
