import { describe, expect, it } from 'vitest'
import { AppError, authFailure, toErrorBody } from './errors.js'

describe('AppError', () => {
  it('carries the status from the shared code table', () => {
    expect(new AppError('BOOKING_OVERLAP').status).toBe(409)
  })

  it('falls back to INTERNAL_ERROR for an unknown code', () => {
    expect(new AppError('NOPE').code).toBe('INTERNAL_ERROR')
  })

  it('gives a request id only for a fault of ours', () => {
    const id = (code) => toErrorBody(new AppError(code), 'req-1').error.request_id
    expect([id('INTERNAL_ERROR'), id('CONFLICT')]).toEqual(['req-1', undefined])
  })

  it('serialises to the API error envelope', () => {
    const body = toErrorBody(new AppError('QUOTE_EXPIRED', { details: { quote_id: 'q1' } }))
    expect(body).toEqual({
      error: {
        code: 'QUOTE_EXPIRED',
        message: 'This quote has expired. Please request a new one.',
        details: { quote_id: 'q1' },
      },
    })
  })
})

describe('a sign-in check that failed', () => {
  it('asks the person to sign in only when their own token was refused', () => {
    expect(authFailure({ status: 403, code: 'bad_jwt' }).code).toBe('UNAUTHENTICATED')
  })

  it.each([
    ['the API key is wrong', { status: 401, message: 'Invalid API key' }],
    ['Supabase did not answer', { status: 0, message: 'fetch failed' }],
  ])('is our fault when %s', (_name, error) => {
    expect(authFailure(error).code).toBe('INTERNAL_ERROR')
  })
})
