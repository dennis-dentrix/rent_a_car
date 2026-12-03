import { vehicleFilterFields } from '@carvo/shared'

/** The cars of one car type. */
export const carsOfType = (cars, slug) => cars.filter((car) => car.class?.slug === slug)

/**
 * Car types with a picture: one with no photo of its own borrows the cover of the newest real car of that type, so
 * a company's upload shows wherever its type does.
 */
export const withCarPhotos = (classes, cars) =>
  classes.map((item) => ({
    ...item,
    image_url:
      item.image_url ??
      carsOfType(cars, item.slug).find((car) => car.photo_paths.length)?.photo_paths[0] ??
      null,
  }))

/**
 * The car types worth showing: those with at least one car listed, which is when the type has a price. An empty type is
 * left out everywhere a renter chooses.
 */
export const listedTypes = (types = []) => types.filter((type) => type.price_per_day_kes !== null)

/** The types a renter is offered, each pictured by its own photo or else a real car's. */
export const shownTypes = (types, cars = []) => withCarPhotos(listedTypes(types), cars)

/** The address of one car's own page. A car whose type is not public has none. */
export const carPath = (car) => (car.class ? `/cars/${car.class.slug}/${car.id}` : null)

const PAGE_SIZE = 24

/**
 * What the API is asked for the choices in a page's address. Each choice is checked on its own, so one mistyped value
 * is ignored instead of failing the search. Lowest price comes first unless asked otherwise.
 */
export function searchRequest({ type, types, service, ...query }) {
  const asked = {
    ...query,
    types: [type, types].filter(Boolean).join(',') || undefined,
    driver: service,
    sort: query.sort ?? 'price_low',
  }
  const checked = Object.entries(vehicleFilterFields).flatMap(([name, field]) => {
    const { success } = field.safeParse(asked[name])
    return success && asked[name] ? [[name, asked[name]]] : []
  })
  const sort = vehicleFilterFields.sort.safeParse(asked.sort).success ? asked.sort : 'price_low'
  return { ...Object.fromEntries(checked), sort, cursor: query.cursor, limit: PAGE_SIZE }
}

// Under this many cars in the whole list, the page says more are coming.
const FEW_CARS = 6
// The choices that leave cars out of a list. The order and the car on show leave none out.
const NARROWING = ['start', 'q', 'type', 'types', 'class', 'tag', 'gear', 'fuel', 'max', 'service']
const ALSO_NARROWING = ['passengers', 'cars', 'place', 'saved', 'cursor']

/** Whether the whole list is still small, as opposed to a search that matched little. */
export function isListFilling({ cars, params, page }) {
  const isNarrowed = [...NARROWING, ...ALSO_NARROWING].some((name) => params[name])
  return !isNarrowed && !page.next && cars.length < FEW_CARS
}

const PRICE_CAPS = 5
const PRICE_ROUNDING = 500

/** The daily budgets a renter may cap a search at: a few round amounts, from the cheapest car to under the dearest. */
export function priceCaps(lowest, highest) {
  const spread = (highest - lowest) / PRICE_CAPS
  const step = Math.max(1, Math.ceil(spread / PRICE_ROUNDING)) * PRICE_ROUNDING
  const first = Math.ceil(lowest / PRICE_ROUNDING) * PRICE_ROUNDING
  const count = Math.max(0, Math.ceil((highest - first) / step))
  return Array.from({ length: count }, (_, index) => first + index * step)
}
