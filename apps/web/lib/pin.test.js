import { describe, expect, it } from 'vitest'
import { distanceKm, distanceText, parsePin } from './pin.js'

const WESTLANDS = { latitude: -1.267, longitude: 36.81 }

describe('a pin typed or pasted', () => {
  it.each([
    ['-1.267, 36.81'],
    ['https://www.google.com/maps/@-1.267,36.81,17z'],
    ['https://maps.google.com/?q=-1.267,36.81'],
    ['https://www.google.com/maps/place/X/@-1.2,36.8,15z/data=!3d-1.267!4d36.81'],
  ])('is read from %s', (typed) => {
    expect(parsePin(typed)).toEqual(WESTLANDS)
  })

  it('is nothing for words, a short link, or a point off the globe', () => {
    for (const typed of ['Westlands', 'https://maps.app.goo.gl/abc', '95, 36.8', '']) {
      expect(parsePin(typed)).toBeNull()
    }
  })
})

describe('how far a car is', () => {
  const jkia = { latitude: -1.3192, longitude: 36.9278 }

  it('is the straight line between the two points', () => {
    expect(distanceKm(WESTLANDS, WESTLANDS)).toBe(0)
    expect(distanceKm(WESTLANDS, jkia)).toBeCloseTo(14.3, 0)
  })

  it('reads in metres when near and kilometres otherwise', () => {
    expect(distanceText(0.1234)).toBe('120 m away')
    expect(distanceText(3.46)).toBe('3.5 km away')
    expect(distanceText(142.6)).toBe('143 km away')
  })
})
