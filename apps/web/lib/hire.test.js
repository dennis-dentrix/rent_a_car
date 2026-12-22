import { describe, expect, it } from 'vitest'
import {
  areDocumentsAccepted,
  areReportsComplete,
  canCancel,
  canChangeDates,
  nextStep,
  paymentTotals,
} from './hire.js'

describe('what a company can do with a booking', () => {
  it('has one next step until the hire is closed', () => {
    const statuses = ['pending_payment', 'confirmed', 'ready', 'active', 'returned', 'closed']
    expect(statuses.map(nextStep)).toEqual([
      'confirmed',
      'ready',
      'active',
      'returned',
      'closed',
      null,
    ])
  })

  it('can cancel only before the car leaves', () => {
    expect(canCancel('ready')).toBe(true)
    expect(canCancel('active')).toBe(false)
  })

  it('counts only money that arrived', () => {
    const payments = [
      { status: 'succeeded', amount_kes: 4000 },
      { status: 'failed', amount_kes: 9000 },
    ]
    expect(paymentTotals({ total_kes: 10000, payments })).toEqual({ paid: 4000, owed: 6000 })
  })
})

describe('which booking sections start folded', () => {
  const file = (type, status) => ({ type, status })
  const accepted = [file('national_id', 'verified'), file('driving_licence', 'verified')]

  it('folds the documents only once both are accepted and nothing waits or stands refused', () => {
    expect(areDocumentsAccepted([...accepted, file('driving_licence', 'replaced')])).toBe(true)
    expect(areDocumentsAccepted([...accepted, file('driving_licence', 'uploaded')])).toBe(false)
    expect(areDocumentsAccepted([accepted[0]])).toBe(false)
  })

  it('folds the reports only once pickup and return are both signed by both', () => {
    const report = (type, ...signed) => ({ type, signed_by: signed })
    const both = (type) => report(type, 'operator', 'renter')
    expect(areReportsComplete([both('pickup'), both('return')])).toBe(true)
    expect(areReportsComplete([both('pickup'), report('return', 'operator')])).toBe(false)
    expect(areReportsComplete([both('pickup')])).toBe(false)
  })
})

describe('changing the dates', () => {
  it('is offered only before the car leaves', () => {
    expect(['confirmed', 'active'].map(canChangeDates)).toEqual([true, false])
  })
})
