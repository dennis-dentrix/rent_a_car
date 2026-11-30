import { describe, expect, it } from 'vitest'
import { assertStartNotInPast } from './stay-start.js'

const NOW = new Date('2026-11-30T07:10:00Z')

describe('when a stay may start', () => {
  it('refuses a start that has passed, naming the field that sent it', () => {
    expect(() => assertStartNotInPast('from', '2026-11-30T09:00:00+03:00', NOW)).toThrow(
      expect.objectContaining({
        code: 'VALIDATION_FAILED',
        details: { from: 'The start time is in the past.' },
      }),
    )
  })

  it('allows a start still ahead', () => {
    expect(() => assertStartNotInPast('from', '2026-11-30T10:30:00+03:00', NOW)).not.toThrow()
  })
})
