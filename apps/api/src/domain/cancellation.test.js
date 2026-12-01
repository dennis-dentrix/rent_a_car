import { describe, expect, it } from 'vitest'
import { cancellationNote, outcomeFigures, readCancellationNote } from './cancellation.js'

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

describe('reading a cancellation back', () => {
  it('finds the reason and whether it was late, and nothing in other words', () => {
    const note = cancellationNote({ reason_code: 'other', note: 'Flight: moved' }, true)
    expect(readCancellationNote(note)).toEqual({ code: 'other', isLate: true })
    expect(readCancellationNote('Cancelled by the customer')).toEqual({ code: null, isLate: false })
    expect(readCancellationNote(null)).toEqual({ code: null, isLate: false })
  })
})

// One booking of a company, as the database returns it.
const row = (fields) => ({
  week: '2026-11-30',
  was_confirmed: true,
  is_cancelled: true,
  is_no_show: false,
  cancelled_by: 'renter',
  note: 'My plans changed',
  ...fields,
})
const kept = { is_cancelled: false, cancelled_by: null, note: null }

describe('a company’s cancellation figures', () => {
  it('counts each week’s confirmed bookings and who cancelled them', () => {
    const { weeks } = outcomeFigures([
      row({}),
      row({ note: 'Late cancellation. I found another car' }),
      row({ cancelled_by: 'company', note: 'Car broke down' }),
      row({ ...kept, is_no_show: true }),
      row({ ...kept, week: '2026-11-23' }),
    ])
    expect(weeks).toEqual([
      {
        week: '2026-11-30',
        confirmed: 4,
        cancelled: 3,
        by_renter: 2,
        by_company: 1,
        late: 1,
        no_shows: 1,
      },
      {
        week: '2026-11-23',
        confirmed: 1,
        cancelled: 0,
        by_renter: 0,
        by_company: 0,
        late: 0,
        no_shows: 0,
      },
    ])
  })
})

describe('why a company’s renters cancel', () => {
  it('counts withdrawn requests apart, and renters’ reasons most common first', () => {
    const figures = outcomeFigures([
      row({ was_confirmed: false, note: 'I found another car' }),
      row({}),
      row({ note: 'My plans changed' }),
      row({ cancelled_by: 'company', note: 'My plans changed' }),
    ])
    expect(figures.withdrawn).toBe(1)
    expect(figures.reasons).toEqual([
      { code: 'plans_changed', count: 2 },
      { code: 'found_another', count: 1 },
    ])
    expect(figures.weeks[0].confirmed).toBe(3)
  })
})
