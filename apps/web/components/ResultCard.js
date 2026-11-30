import Link from 'next/link'
import { BadgeCheck } from 'lucide-react'
import Button from '@/components/Button'
import CarCover from '@/components/CarCover'
import Price from '@/components/Price'
import { copy } from '@/copy/en'
import { carFactList, carName } from '@/lib/car-facts'
import { CAR_ICONS } from '@/lib/car-icons'
import { cx } from '@/lib/cx'
import { carPath } from '@/lib/live-cars'
import { withParams } from '@/lib/query'
import { hireDays } from '@/lib/stay-range'
import { DEFAULT_PICKUP_TIME } from '@/lib/stay-times'

const text = copy.liveCars
const SHOWN_FACTS = ['seats', 'transmission', 'fuel_type']
const PILL = 'rounded-pill bg-overlay px-3 py-1 text-caption text-label backdrop-blur'
const COVER_LINK = 'absolute inset-0 rounded-panel'

// The whole card is one link: to the car's page on a smaller screen, and to the panel beside the list on a wide one.
function CardLinks({ name, pagePath, panelPath, isChosen }) {
  const label = text.open(name)
  return (
    <>
      <Link href={pagePath} aria-label={label} className={cx(COVER_LINK, 'wide:hidden')} />
      <Link
        href={panelPath}
        scroll={false}
        aria-label={label}
        aria-current={isChosen ? 'true' : undefined}
        className={cx(COVER_LINK, 'hidden wide:block')}
      />
    </>
  )
}

function Photo({ car, name }) {
  return (
    <div className="relative">
      <CarCover
        car={car}
        name={name}
        sizes="(min-width: 1200px) 320px, (min-width: 768px) 50vw, 100vw"
        className="aspect-[16/10]"
      />
      <div className="absolute left-3 top-3 flex flex-wrap gap-2">
        {car.class && <span className={PILL}>{car.class.name}</span>}
        <span className={PILL}>
          {car.booking_mode === 'request' ? text.onRequest : text.instant}
        </span>
      </div>
    </div>
  )
}

// A hire shorter than the company's minimum is charged as the minimum, which the card says.
const isRaised = (car, { start, end, startTime = DEFAULT_PICKUP_TIME, endTime = startTime }) =>
  Boolean(start) && car.days > hireDays({ start, end, startTime, endTime })

// Who rents it out, what it is, and what it costs: per day, and for the chosen dates.
function Title({ car, name, choices }) {
  return (
    <>
      <p className="flex items-center gap-1 text-caption uppercase text-label-2">
        <BadgeCheck size={14} className="shrink-0 text-verified" aria-label={text.approved} />
        <span className="truncate">{car.operator_name}</span>
      </p>
      <div className="flex items-start justify-between gap-3">
        <h3 className="text-headline">{[name, car.year].filter(Boolean).join(' · ')}</h3>
        {car.daily_rate_kes > 0 && (
          <p className="shrink-0 text-right text-headline text-primary">
            <Price kes={car.daily_rate_kes} />
            <span className="block text-footnote font-normal text-label-2">{text.perDay}</span>
          </p>
        )}
      </div>
      {car.total_kes !== undefined && (
        <p className="text-footnote text-label-2">
          {text.total(car.days)} <Price kes={car.total_kes} className="font-semibold text-label" />
          {isRaised(car, choices) && <span className="block">{text.minimum(car.days)}</span>}
        </p>
      )}
    </>
  )
}

function Facts({ car }) {
  const facts = carFactList(car).filter((fact) => SHOWN_FACTS.includes(fact.key))
  if (!facts.length) return null
  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-1 border-t border-separator pt-3 text-footnote text-label-2">
      {facts.map((fact) => {
        const Icon = CAR_ICONS[fact.key]
        return (
          <li key={fact.key} className="flex items-center gap-1">
            <Icon size={16} className="text-primary" aria-hidden="true" />
            {fact.value}
          </li>
        )
      })}
    </ul>
  )
}

// Where there is no panel beside the list, a car that is priced for the dates can be booked from its card.
function BookNow({ car, choices }) {
  if (car.total_kes === undefined) return null
  return (
    <div className="relative px-4 pb-4 wide:hidden">
      <Button href={withParams(`/book/${car.id}`, choices)} isFullWidth>
        {car.booking_mode === 'request' ? text.reserve : text.book}
      </Button>
    </div>
  )
}

/**
 * One search result: photo, company, car, price, and the facts a renter compares. `panelPath` shows it beside the
 * list on a wide screen, where `isChosen` marks the one on show.
 */
export default function ResultCard({ car, choices, panelPath, isChosen }) {
  const name = carName(car, car.class?.name)
  const base = carPath(car)
  const pagePath = base ? withParams(base, choices) : '/cars'
  return (
    <li
      className={cx(
        'relative flex flex-col overflow-hidden rounded-panel border bg-surface shadow-1',
        isChosen ? 'border-separator wide:border-primary wide:shadow-2' : 'border-separator',
      )}
    >
      <Photo car={car} name={name} />
      <div className="flex flex-1 flex-col gap-2 p-4">
        <Title car={car} name={name} choices={choices} />
        <div className="mt-auto">
          <Facts car={car} />
        </div>
      </div>
      {/* After the content, so it lies over the whole card; the button comes after it, so it stays pressable. */}
      <CardLinks name={name} pagePath={pagePath} panelPath={panelPath} isChosen={isChosen} />
      <BookNow car={car} choices={choices} />
    </li>
  )
}
