import { CarFront } from '@/components/icons'
import AskButton from '@/components/AskButton'
import Button from '@/components/Button'
import CarCard from '@/components/CarCard'
import CarPanel from '@/components/CarPanel'
import DistanceButton from '@/components/DistanceButton'
import EmptyState from '@/components/EmptyState'
import FilterRail from '@/components/FilterRail'
import ComingSoon from '@/components/ComingSoon'
import ResultsGrid from '@/components/ResultsGrid'
import SortSelect from '@/components/SortSelect'
import { copy } from '@/copy/en'
import { cx } from '@/lib/cx'
import { isListFilling } from '@/lib/live-cars'
import { withParams } from '@/lib/query'
import { carriedChoices } from '@/lib/stay-query'

const text = copy.liveCars

function NoCars() {
  return (
    <EmptyState
      icon={CarFront}
      title={copy.cars.emptyTitle}
      message={copy.cars.emptyText}
      action={
        <div className="flex flex-col items-center gap-3">
          <Button href="/cars" variant="tonal">
            {copy.cars.clear}
          </Button>
          <AskButton variant="plain">{text.filters.helpAction}</AskButton>
        </div>
      }
    />
  )
}

// How many were found, where one page holds them all; otherwise only that these are cars.
function heading({ cars, params, page }) {
  if (page.next || params.cursor) return copy.cars.title
  return params.start ? text.availableFor(cars.length) : text.toRent(cars.length)
}

// The way to the next page of results, and back to the first.
function Pages({ params, page }) {
  const { cursor, ...choices } = params
  if (!page.next && !cursor) return null
  return (
    <nav aria-label={text.pages} className="flex flex-wrap gap-3">
      {cursor && (
        <Button href={withParams('/cars', choices)} variant="tonal">
          {text.firstPage}
        </Button>
      )}
      {page.next && (
        <Button href={withParams('/cars', { ...choices, cursor: page.next })}>{text.more}</Button>
      )}
    </nav>
  )
}

function Results({ cars, params, panel }) {
  return (
    <ResultsGrid isBesidePanel={Boolean(panel)}>
      {cars.map((car) => (
        <CarCard
          key={car.id}
          car={car}
          choices={carriedChoices(params)}
          panelPath={withParams('/cars', { ...params, car: car.id })}
          isChosen={panel?.car.id === car.id}
        />
      ))}
    </ResultsGrid>
  )
}

/**
 * The search: filters, a page of cars in the order the API gave them, and on a wide screen the chosen car's panel.
 * `facets` is what the filters offer, `page.next` the cursor of the following page, and `panel` the car on show
 * (`{ car, query, closePath }`), if any.
 */
export default function LiveCars({ cars, facets, params, page, panel }) {
  const isFilling = isListFilling({ cars, params, page })
  return (
    <div
      className={cx(
        'grid gap-6 lg:grid-cols-[16rem_1fr] lg:items-start',
        panel && 'xl:grid-cols-[15rem_21rem_1fr]',
      )}
    >
      <FilterRail facets={facets} params={params} />
      <section className="flex min-w-0 flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-title-2">{heading({ cars, params, page })}</h2>
          <div className="flex flex-wrap items-center gap-2">
            {cars.some((car) => car.pin) && <DistanceButton />}
            <SortSelect params={params} />
          </div>
        </div>
        {cars.length === 0 && !isFilling && <NoCars />}
        <Results cars={cars} params={params} panel={panel} />
        {isFilling && <ComingSoon text={text.moreSoon} icon={CarFront} />}
        <Pages params={params} page={page} />
      </section>
      {panel && <CarPanel {...panel} />}
    </div>
  )
}
