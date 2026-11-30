import { describe, expect, it } from 'vitest'
import {
  earliestDay,
  formatStayRange,
  hasPassed,
  hireDays,
  openTimes,
  pickupTimeChange,
  stayFromNow,
} from './stay-range.js'

describe('formatStayRange', () => {
  it('shows a range, a single day, or nothing', () => {
    expect(formatStayRange({ start: '2026-12-01', end: '2026-12-04' })).toBe(
      'Tue 1 Dec – Fri 4 Dec',
    )
    expect(formatStayRange({ start: '2026-12-01', end: '2026-12-01' })).toBe('Tue 1 Dec')
    expect(formatStayRange({ start: null, end: null })).toBe('')
  })
})

describe('how long a hire is', () => {
  const stay = { start: '2027-03-01', end: '2027-03-04', startTime: '09:00', endTime: '09:00' }

  it('counts 24-hour periods, so a later return adds a day', () => {
    expect(hireDays(stay)).toBe(3)
    expect(hireDays({ ...stay, endTime: '07:00' })).toBe(3)
    expect(hireDays({ ...stay, endTime: '18:00' })).toBe(4)
    expect(hireDays({ ...stay, end: null })).toBe(1)
  })

  it('moves the return time with the pickup time until it is set apart', () => {
    expect(pickupTimeChange(stay, '14:00')).toEqual({ startTime: '14:00', endTime: '14:00' })
    expect(pickupTimeChange({ ...stay, endTime: '18:00' }, '14:00')).toEqual({ startTime: '14:00' })
  })
})

// 10:10 in Nairobi on 30 November.
const NOW = new Date('2026-11-30T07:10:00Z')
const LATE = new Date('2026-11-30T20:00:00Z')
const chosen = (start, startTime, { end = '2026-12-03', endTime = startTime } = {}) => ({
  start,
  end,
  startTime,
  endTime,
})

describe('the pickup times still open', () => {
  it('are those still to come today, and every time on a later day', () => {
    expect(openTimes('2026-11-30', NOW)[0]).toBe('10:30')
    expect(openTimes('2026-12-01', NOW)[0]).toBe('06:00')
    expect(openTimes('2026-11-29', NOW)).toEqual([])
  })

  it('makes tomorrow the first day once today has none left', () => {
    expect(earliestDay(NOW)).toBe('2026-11-30')
    expect(earliestDay(LATE)).toBe('2026-12-01')
  })

  it('knows a pickup that has passed', () => {
    expect(hasPassed(chosen('2026-11-30', '09:00'), NOW)).toBe(true)
    expect(hasPassed(chosen('2026-11-30', '10:30'), NOW)).toBe(false)
    expect(hasPassed({ start: null }, NOW)).toBe(false)
  })
})

describe('a chosen stay brought up to the present', () => {
  it('moves a past pickup to the next open time, and the return with it', () => {
    expect(stayFromNow(chosen('2026-11-30', '09:00'), NOW)).toEqual(chosen('2026-11-30', '10:30'))
    expect(stayFromNow(chosen('2026-11-30', '09:00', { endTime: '18:00' }), NOW).endTime).toBe(
      '18:00',
    )
  })

  it('leaves a stay that is still ahead as it is', () => {
    const later = chosen('2026-12-01', '09:00')
    expect(stayFromNow(later, NOW)).toBe(later)
  })

  it('starts tomorrow when today is over, never ending before it starts', () => {
    const today = chosen('2026-11-30', '09:00', { end: '2026-11-30' })
    expect(stayFromNow(today, LATE)).toEqual(chosen('2026-12-01', '09:00', { end: '2026-12-01' }))
  })
})
