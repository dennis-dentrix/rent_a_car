import { describe, expect, it } from 'vitest'
import {
  carPath,
  searchRequest,
  priceCaps,
  withCarPhotos,
  listedTypes,
  shownTypes,
  isListFilling,
} from './live-cars.js'

describe('what the API is asked for a search', () => {
  it('carries the choices, cheapest first, a page at a time', () => {
    const asked = searchRequest({
      type: 'suv',
      types: 'van',
      service: 'self_drive',
      gear: 'manual',
    })
    expect(asked).toMatchObject({
      types: 'suv,van',
      driver: 'self_drive',
      gear: 'manual',
      sort: 'price_low',
      limit: 24,
    })
  })

  it('ignores a mistyped choice instead of failing', () => {
    const asked = searchRequest({ gear: 'flying', max: 'cheap', sort: 'best', type: '../x' })
    expect(asked).toEqual({ sort: 'price_low', cursor: undefined, limit: 24 })
  })
})

describe('a car type\u2019s picture', () => {
  const photographed = { id: 3, class: { slug: 'suv' }, photo_paths: ['vehicles/3/a.jpg'] }

  it('keeps its own, and otherwise borrows a real car\u2019s cover', () => {
    const classes = [
      { slug: 'suv', image_url: null },
      { slug: 'van', image_url: null },
    ]
    expect(withCarPhotos(classes, [photographed]).map((item) => item.image_url)).toEqual([
      'vehicles/3/a.jpg',
      null,
    ])
    expect(
      withCarPhotos([{ slug: 'suv', image_url: 'own.jpg' }], [photographed])[0].image_url,
    ).toBe('own.jpg')
  })

  it('gives a car a page only when its type has one', () => {
    expect(carPath(photographed)).toBe('/cars/suv/3')
    expect(carPath({ id: 4, class: null })).toBeNull()
  })
})

describe('the daily budgets offered', () => {
  it('are round amounts below the dearest car, none when every car costs the same', () => {
    expect(priceCaps(3500, 4500)).toEqual([3500, 4000])
    expect(priceCaps(3200, 20000)).toEqual([3500, 7000, 10500, 14000, 17500])
    expect(priceCaps(4000, 4000)).toEqual([])
  })
})

describe('car types shown to renters', () => {
  it('are those with a car listed, so none is offered that cannot be hired', () => {
    const types = [
      { slug: 'compact', price_per_day_kes: null },
      { slug: 'economy', price_per_day_kes: 3500 },
    ]
    expect(listedTypes(types)).toEqual([types[1]])
    expect(listedTypes(undefined)).toEqual([])
  })

  it('are pictured by a real car of the type', () => {
    const types = [{ slug: 'suv', price_per_day_kes: 9000 }]
    const cars = [{ class: { slug: 'suv' }, photo_paths: ['vehicles/a/front.jpg'] }]
    expect(shownTypes(types, cars)[0].image_url).toBe('vehicles/a/front.jpg')
    expect(shownTypes(types, undefined)[0].image_url).toBeNull()
  })
})

describe('a list that is still filling', () => {
  const list = (count, params = {}, page = {}) => ({ cars: Array(count).fill({}), params, page })

  it('is a short or empty list with nothing narrowing it', () => {
    expect(isListFilling(list(0))).toBe(true)
    expect(isListFilling(list(2, { sort: 'price_low', car: '3' }))).toBe(true)
    expect(isListFilling(list(6))).toBe(false)
  })

  it('is not a search that matched little, or one page of many', () => {
    expect(isListFilling(list(0, { gear: 'manual' }))).toBe(false)
    expect(isListFilling(list(1, { start: '2027-01-02' }))).toBe(false)
    expect(isListFilling(list(2, {}, { next: 'abc' }))).toBe(false)
  })
})
