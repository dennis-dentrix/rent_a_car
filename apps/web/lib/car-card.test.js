import { describe, expect, it } from 'vitest'
import { cardFacts } from './car-card.js'
import { carTitle } from './car-facts.js'

describe('what a car card says', () => {
  const car = { model: 'Demio', year: 2017, engine_cc: 1300, seats: 5, fuel_type: 'petrol' }

  it('lists the type first, and only the details that were filled in', () => {
    const facts = cardFacts({ ...car, class: { name: 'Economy' } })
    expect(facts.map((fact) => fact.key)).toEqual(['type', 'fuel_type', 'seats'])
    expect(facts.at(-1).value).toBe(5)
    expect(cardFacts({})).toEqual([])
  })

  it('titles a car by its model, engine, and year, or its type when the model is unknown', () => {
    expect(carTitle(car)).toBe('Demio 1.3L 2017')
    expect(carTitle({ class: { name: 'Economy' } })).toBe('Economy')
  })
})
