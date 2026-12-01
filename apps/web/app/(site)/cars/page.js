import { cookies } from 'next/headers'
import Alert from '@/components/Alert'
import Button from '@/components/Button'
import { copy } from '@/copy/en'
import {
  getCarFacets,
  getCarReviews,
  getSearchOptions,
  getVehicle,
  getVehicles,
} from '@/lib/catalogue'
import { searchRequest } from '@/lib/live-cars'
import { pageMetadata } from '@/lib/seo'
import { withParams } from '@/lib/query'
import { breadcrumbJsonLd } from '@/lib/structured-data'
import JsonLd from '@/components/JsonLd'
import LiveCars from '@/components/LiveCars'
import NoSavedCars from '@/components/NoSavedCars'
import SearchSummary from '@/components/SearchSummary'
import { SAVED_COOKIE, readSaved } from '@/lib/saved'
import { currentQuery, readStay, stayRequest } from '@/lib/stay-query'

// A search with dates or filters is a variation of the main page: it points at /cars and is kept out of the index.
export async function generateMetadata({ searchParams }) {
  const hasFilters = Object.values(await searchParams).some(Boolean)
  return pageMetadata({ ...copy.cars.meta, path: '/cars', isIndexable: !hasFilters })
}

const CRUMBS = [
  { name: copy.cars.crumbs.home, path: '/' },
  { name: copy.cars.title, path: '/cars' },
]

function LoadError({ params }) {
  return (
    <Alert
      tone="error"
      title={copy.cars.errorTitle}
      action={
        <Button href={withParams('/cars', params)} variant="tonal" size="compact">
          {copy.cars.retry}
        </Button>
      }
    >
      {copy.cars.errorText}
    </Alert>
  )
}

// The address keeps every choice, so a filter link or a retry never loses the dates.
const paramsFrom = (query, stay) => ({
  start: stay.start,
  end: stay.end,
  startTime: stay.startTime,
  endTime: stay.endTime,
  pickup: query.pickup,
  dropoff: query.dropoff,
  place: query.place,
  passengers: query.passengers,
  cars: query.cars,
  service: query.service,
  types: query.types,
  q: query.q,
  tag: query.tag,
  class: query.class,
  type: query.type,
  gear: query.gear,
  max: query.max,
  sort: query.sort,
  cursor: query.cursor,
  fuel: query.fuel,
  car: query.car,
  saved: query.saved,
})

// With dates, the search line under the title already says what was asked for.
const pageSubtitle = (text, stay) => {
  if (text) return copy.cars.forQuery(text)
  return stay.start ? undefined : copy.cars.subtitle
}

// The car the renter chose, beside the results. It stays on show when new dates take it out of the list, so the
// panel can say why.
async function loadPanel({ query, params, dates }) {
  if (!query.car) return null
  const [{ data: car }, reviews] = await Promise.all([
    getVehicle(query.car, dates),
    getCarReviews(query.car),
  ])
  if (!car) return null
  const closePath = withParams('/cars', { ...params, car: undefined })
  return { car, query: params, closePath, reviews: reviews.data ?? [] }
}

// What narrows the list to the visitor's saved cars: nothing unless they asked for them, and null when none are saved.
async function savedChoice({ saved }) {
  if (!saved) return {}
  const ids = readSaved((await cookies()).get(SAVED_COOKIE)?.value)
  return ids.length ? { ids: ids.join(',') } : null
}

export default async function CarsPage({ searchParams }) {
  const query = currentQuery(await searchParams, new Date())
  const saved = await savedChoice(query)
  if (!saved) return <NoSavedCars />
  const stay = readStay(query)
  const dates = stayRequest(query)
  const [found, facets, search] = await Promise.all([
    getVehicles({ ...dates, ...searchRequest(query), ...saved }),
    getCarFacets(dates),
    getSearchOptions(),
  ])
  const params = paramsFrom(query, stay)
  const error = found.error ?? facets.error
  const panel = await loadPanel({ query, params, dates })
  return (
    <>
      <JsonLd data={breadcrumbJsonLd(CRUMBS)} />
      <div className="flex flex-col gap-6">
        <header>
          <h1 className="text-display">
            {query.saved ? copy.liveCars.savedTitle : copy.cars.title}
          </h1>
          <p className="text-body text-label-2">{pageSubtitle(query.q, stay)}</p>
        </header>
        <SearchSummary params={params} search={search} />
        {error ? (
          <LoadError params={params} />
        ) : (
          <LiveCars
            cars={found.data}
            facets={facets.data}
            params={params}
            page={{ next: found.meta?.next_cursor }}
            panel={panel}
          />
        )}
      </div>
    </>
  )
}
