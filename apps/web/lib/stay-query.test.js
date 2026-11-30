import { describe, expect, it } from 'vitest'
import { carriedChoices, currentQuery, stayRequest } from './stay-query.js'

const dates = { start: '2027-03-01', end: '2027-03-04' }

describe('the stay in a page address', () => {
  it('asks the API for the dates in Nairobi time, with a chauffeur only when chosen', () => {
    expect(stayRequest(dates)).toEqual({
      from: '2027-03-01T09:00:00+03:00',
      to: '2027-03-04T09:00:00+03:00',
    })
    expect(stayRequest({ ...dates, service: 'chauffeur_driven' }).with_chauffeur).toBe('true')
  })

  it('asks for nothing when the dates are missing or the wrong way round', () => {
    expect(stayRequest({ start: '2027-03-04', end: '2027-03-01' })).toEqual({})
    expect(stayRequest({ start: 'soon' })).toEqual({})
  })

  it('never asks for a pickup that has passed, and keeps the other choices', () => {
    const now = new Date('2026-11-30T07:10:00Z')
    // Long gone, and earlier today with no time in the address.
    for (const start of ['2020-01-01', '2026-11-30']) {
      const query = currentQuery({ start, end: start, pickup: 'JKIA' }, now)
      const { from } = stayRequest(query)
      expect(from === undefined || new Date(from) > now).toBe(true)
      expect(query.pickup).toBe('JKIA')
    }
  })

  it('leaves a stay that is still ahead as it is', () => {
    expect(currentQuery(dates, new Date('2026-11-30T07:10:00Z'))).toEqual(dates)
  })

  it('carries the search choices on and drops the filters', () => {
    expect(carriedChoices({ ...dates, pickup: 'JKIA', gear: 'manual' })).toMatchObject({
      ...dates,
      pickup: 'JKIA',
    })
    expect(carriedChoices({ gear: 'manual' })).not.toHaveProperty('gear')
  })
})
