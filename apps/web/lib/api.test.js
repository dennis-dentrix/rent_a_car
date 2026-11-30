import { afterEach, describe, expect, it, vi } from 'vitest'
import { quoteResponseSchema } from '@carvo/shared'
import { apiSend } from './api.js'

const answers = (data) =>
  vi.stubGlobal('fetch', async () => ({ ok: true, json: async () => ({ data }) }))
const quote = () => apiSend('POST', '/quotes', { schema: quoteResponseSchema })

describe('an answer the page depends on', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('is passed on whole when it has what the page needs', async () => {
    const data = { id: 'q1', total_kes: 12000, breakdown: [] }
    answers(data)
    expect(await quote()).toMatchObject({ data })
  })

  it.each([
    ['a price that is not a whole number', { id: 'q1', total_kes: '12000' }],
    ['nothing', null],
  ])('is refused when it holds %s', async (_name, data) => {
    answers(data)
    expect(await quote()).toEqual({ error: 'BAD_RESPONSE' })
  })
})
