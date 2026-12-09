import { describe, expect, it } from 'vitest'
import { copy } from '../copy/en.js'
import { authProblem, isOutage, problemFor } from './problem.js'

describe('what a person is told when a call fails', () => {
  it('says the server was not reached', () => {
    expect(problemFor({ error: 'UNREACHABLE' })).toBe(copy.errors.unreachable)
  })

  it('quotes the reference for a fault of ours', () => {
    const told = problemFor({ error: 'INTERNAL_ERROR', reference: 'req-1' })
    expect(told).toContain('req-1')
  })

  it('passes on the server’s own explanation, whatever kind of refusal it is', () => {
    const told = problemFor({ error: 'RATE_LIMITED', message: 'Wait a minute.' })
    expect(told).toBe('Wait a minute.')
  })

  it('says what happened when the server only knows that something broke', () => {
    const told = problemFor({
      error: 'INTERNAL_ERROR',
      message: 'Something went wrong on our side.',
    })
    expect(told).toBe(copy.errors.ourFault)
  })

  it('says to wait when sign-in has had too many tries, and names a weak password', () => {
    expect(authProblem({ code: 'over_request_rate_limit' })).toBe(copy.auth.errors.tooMany)
    expect(authProblem({ code: 'weak_password' })).toBe(copy.auth.errors.weak)
    expect(authProblem({ code: 'something_new' })).toBe(copy.errors.ourFault)
  })

  it('does not take a fault of ours for being signed out', () => {
    const outages = ['UNREACHABLE', 'INTERNAL_ERROR', 'UNAUTHENTICATED', undefined].map(isOutage)
    expect(outages).toEqual([true, true, false, false])
  })
})
