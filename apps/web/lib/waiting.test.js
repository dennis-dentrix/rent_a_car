import { describe, expect, it } from 'vitest'
import { batchFraction, fileFraction, reportFraction, waitingStage } from './waiting.js'

describe('showing a wait', () => {
  it('shows nothing for a second, a spinner to ten seconds, then a bar', () => {
    expect([0, 999, 1000, 9999, 10000, 60000].map(waitingStage)).toEqual([
      'none',
      'none',
      'spinner',
      'spinner',
      'bar',
      'bar',
    ])
  })
})

describe('how far a saved report has got', () => {
  it('grows with each photo sent and still has a step left when the last one is in', () => {
    const steps = [
      reportFraction('preparing'),
      reportFraction('uploading', 0, 4),
      reportFraction('uploading', 4, 4),
      reportFraction('saving'),
    ]
    expect(steps).toEqual([...steps].sort((a, b) => a - b))
    expect(steps.at(-1)).toBeLessThan(1)
  })
})

describe('how far a batch of files has got', () => {
  it('never reaches the end for a file whose bytes are sent but not yet saved', () => {
    expect(fileFraction({ status: 'uploading', percent: 100 })).toBeLessThan(0.95)
    expect(fileFraction({ status: 'processing' })).toBeLessThan(1)
  })

  it('counts the files done plus the one in hand, and only completes when all are done', () => {
    const current = { status: 'uploading', percent: 50 }
    expect(batchFraction({ total: 4, done: 1, current })).toBeCloseTo(
      (1 + fileFraction(current)) / 4,
    )
    expect(batchFraction({ total: 4, done: 4 })).toBe(1)
    expect(batchFraction({ total: 0, done: 0 })).toBe(0)
  })
})
