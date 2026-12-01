import { describe, expect, it } from 'vitest'
import { cancellationNote } from './cancellation.js'

describe('what the company is told about a cancellation', () => {
  it('is the reason chosen, with anything the renter typed', () => {
    expect(cancellationNote({ reason_code: 'plans_changed' }, false)).toBe('My plans changed')
    expect(cancellationNote({ reason_code: 'other', note: 'Flight moved' }, false)).toBe(
      'Another reason: Flight moved',
    )
  })

  it('says first when it came late', () => {
    expect(cancellationNote({ reason_code: 'wrong_dates' }, true)).toBe(
      'Late cancellation. I chose the wrong dates',
    )
  })
})
