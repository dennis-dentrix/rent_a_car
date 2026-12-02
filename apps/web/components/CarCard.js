import Link from 'next/link'
import Button from '@/components/Button'
import CarCover from '@/components/CarCover'
import Distance from '@/components/Distance'
import LinkPending from '@/components/LinkPending'
import ListingCard from '@/components/ListingCard'
import Price from '@/components/Price'
import Rating from '@/components/Rating'
import SaveButton from '@/components/SaveButton'
import StatusPill from '@/components/StatusPill'
import { copy } from '@/copy/en'
import { cardFacts } from '@/lib/car-card'
import { carName, carTitle } from '@/lib/car-facts'
import { CAR_ICONS } from '@/lib/car-icons'
import { cx } from '@/lib/cx'
import { carPath } from '@/lib/live-cars'
import { withParams } from '@/lib/query'
import { hireDays } from '@/lib/stay-range'
import { DEFAULT_PICKUP_TIME } from '@/lib/stay-times'

const text = copy.liveCars
const COVER_LINK = 'absolute inset-0 flex items-center justify-center rounded-panel text-primary'
// Shown over the card from the tap until the car's page is there.
const WAITING = <LinkPending size={28} className="rounded-pill bg-surface p-1 shadow-2" />

// The whole card is one link, to the car's page. Where there is a panel beside the list (`panelPath`), a wide screen
// opens the car there instead.
function CardLinks({ name, pagePath, panelPath, isChosen }) {
  const label = text.open(name)
  return (
    <>
      <Link href={pagePath} aria-label={label} className={cx(COVER_LINK, panelPath && 'xl:hidden')}>
        {WAITING}
      </Link>
      {panelPath && (
        <Link
          href={panelPath}
          scroll={false}
          aria-label={label}
          aria-current={isChosen ? 'true' : undefined}
          className={cx(COVER_LINK, 'hidden xl:flex')}
        >
          {WAITING}
        </Link>
      )}
    </>
  )
}

// Whether the car can be had: available for the chosen dates, or how a booking of it is answered.
function Availability({ car }) {
  if (car.booking_mode === 'request') return <StatusPill tone="info">{text.onRequest}</StatusPill>
  const label = car.total_kes === undefined ? text.instant : text.free
  return <StatusPill tone="success">{label}</StatusPill>
}

// A hire shorter than the company's minimum is charged as the minimum, which the card says.
const isRaised = (car, { start, end, startTime = DEFAULT_PICKUP_TIME, endTime = startTime }) =>
  Boolean(start) && car.days > hireDays({ start, end, startTime, endTime })

function Total({ car, choices }) {
  if (car.total_kes === undefined) return null
  return (
    <p className="text-footnote text-label-2">
      {text.total(car.days)} <Price kes={car.total_kes} className="font-semibold text-label" />
      {isRaised(car, choices) && <span className="block">{text.minimum(car.days)}</span>}
    </p>
  )
}

// Where there is no panel beside the list, a car that is priced for the dates can be booked from its card.
function BookNow({ car, choices }) {
  if (car.total_kes === undefined) return null
  return (
    <div className="relative px-4 pb-4 xl:hidden">
      <Button href={withParams(`/book/${car.id}`, choices)} isFullWidth>
        {car.booking_mode === 'request' ? text.reserve : text.book}
      </Button>
    </div>
  )
}

const factsFor = (car) =>
  cardFacts(car).map((fact) => ({
    ...fact,
    icon: CAR_ICONS[fact.key],
    label: fact.key === 'seats' ? fact.label : undefined,
  }))

function Marks({ car }) {
  return (
    <>
      <Rating rating={car.rating} />
      <Availability car={car} />
      <Distance pin={car.pin} />
    </>
  )
}

/**
 * One real car, wherever cars are listed. `choices` are the search's dates and places, carried to the next page.
 * `panelPath` shows it beside the list on a wide screen, where `isChosen` marks the one on show.
 */
export default function CarCard({ car, choices = {}, panelPath, isChosen }) {
  const name = carName(car, car.class?.name)
  const base = carPath(car)
  const pagePath = base ? withParams(base, choices) : '/cars'
  return (
    <li>
      <ListingCard
        badges={<Marks car={car} />}
        picture={
          <CarCover
            car={car}
            name={name}
            sizes="(min-width: 1280px) 320px, (min-width: 768px) 50vw, 100vw"
            className="h-full"
          />
        }
        eyebrow={[car.make, car.operator_name].filter(Boolean).join(' · ')}
        title={carTitle(car)}
        price={car.daily_rate_kes}
        note={<Total car={car} choices={choices} />}
        facts={factsFor(car)}
        isChosen={isChosen}
      >
        {/* After the content, so it lies over the whole card; what follows stays pressable above it. */}
        <CardLinks name={name} pagePath={pagePath} panelPath={panelPath} isChosen={isChosen} />
        <div className="absolute right-2 top-2">
          <SaveButton carId={car.id} name={name} />
        </div>
        {panelPath && <BookNow car={car} choices={choices} />}
      </ListingCard>
    </li>
  )
}
