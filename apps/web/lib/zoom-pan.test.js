import { describe, expect, it } from 'vitest'
import { MAX_SCALE, framed } from './zoom-pan'

const size = { width: 400, height: 300 }

describe('framing a zoomed picture', () => {
  it('keeps an unzoomed picture in place', () => {
    expect(framed({ scale: 1, x: 80, y: -50 }, size)).toEqual({ scale: 1, x: 0, y: 0 })
  })

  it('lets a zoomed picture move only as far as its edge', () => {
    expect(framed({ scale: 2, x: 999, y: -999 }, size)).toEqual({ scale: 2, x: 200, y: -150 })
  })

  it('does not zoom past the limits', () => {
    expect(framed({ scale: 50, x: 0, y: 0 }, size).scale).toBe(MAX_SCALE)
    expect(framed({ scale: 0.2, x: 0, y: 0 }, size).scale).toBe(1)
  })
})
