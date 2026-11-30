import { carName } from '@/lib/car-facts'

/** A booking named by its car ("Mazda Demio 2017"), or by its car type when the car is not known. */
export function bookingTitle({ car, reference }, typeName) {
  const name = car ? [carName(car, ''), car.year].filter(Boolean).join(' ') : ''
  return name || typeName || reference
}
