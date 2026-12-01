import { describe, expect, it } from 'vitest'
import { isDismissed, rubberBand, sheetOffset } from './rubber-band.js'

describe('pulling past an edge', () => {
  it('gives less the further it is pulled, and never runs out of room', () => {
    const first = rubberBand(100, 400)
    expect(first).toBeGreaterThan(0)
    expect(first).toBeLessThan(100)
    expect(rubberBand(200, 400) - first).toBeLessThan(first)
    expect(rubberBand(100000, 400)).toBeLessThan(400)
    expect(rubberBand(-100, 400)).toBe(-first)
  })

  it('lets a sheet follow the finger down and resist going up', () => {
    expect(sheetOffset(80, 400)).toBe(80)
    expect(sheetOffset(-80, 400)).toBeGreaterThan(-80)
  })
})

describe('letting go of a sheet', () => {
  it.each([
    ['dragged far', { pull: 200, ms: 2000, height: 400 }, true],
    ['flicked', { pull: 60, ms: 80, height: 400 }, true],
    ['nudged', { pull: 40, ms: 600, height: 400 }, false],
    ['pushed up', { pull: -300, ms: 50, height: 400 }, false],
  ])('closes it only when meant: %s', (_name, drag, closes) => {
    expect(isDismissed(drag)).toBe(closes)
  })
})
