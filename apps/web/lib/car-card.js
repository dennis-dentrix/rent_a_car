import { carFactList } from '@/lib/car-facts'

const SHOWN = ['transmission', 'fuel_type', 'seats']

/** The facts on a result card, in the card's order: the car's type first, then gearbox, fuel, and seats. */
export function cardFacts(car) {
  const known = carFactList(car)
  // Seats read as a number beside their icon, so the line fits on one card.
  const facts = SHOWN.flatMap((key) => known.filter((fact) => fact.key === key)).map((fact) =>
    fact.key === 'seats' ? { ...fact, value: car.seats } : fact,
  )
  const type = car.class && { key: 'type', value: car.class.name }
  return [type, ...facts].filter(Boolean)
}
