import Link from 'next/link'
import { MessageCircle, X } from 'lucide-react'
import ApprovedBy from '@/components/ApprovedBy'
import Button from '@/components/Button'
import CarBooking from '@/components/CarBooking'
import CarGallery from '@/components/CarGallery'
import CarSpecs from '@/components/CarSpecs'
import PanelViews from '@/components/PanelViews'
import { copy } from '@/copy/en'
import { carName } from '@/lib/car-facts'
import { carPath } from '@/lib/live-cars'
import { withParams } from '@/lib/query'
import { carriedChoices } from '@/lib/stay-query'

const text = copy.liveCars.panel

function Heading({ car, name, closePath }) {
  return (
    <div className="flex items-start justify-between gap-3">
      <div>
        <ApprovedBy name={car.operator_name} />
        <h2 className="text-title-2">{name}</h2>
      </div>
      {closePath && (
        <Link
          href={closePath}
          scroll={false}
          aria-label={text.close}
          className="state-layer inline-flex min-h-touch min-w-touch items-center justify-center rounded-pill bg-fill"
        >
          <X size={20} aria-hidden="true" />
        </Link>
      )}
    </div>
  )
}

function BookView({ car, query }) {
  const choices = carriedChoices(query)
  return (
    <>
      <CarBooking
        key={`${car.id}-${query.start}-${query.end}`}
        car={car}
        query={query}
        isPassed={false}
      />
      <Button
        href={withParams('/account/messages/new', { car: car.id, ...choices })}
        variant="tonal"
        isFullWidth
      >
        <MessageCircle size={18} aria-hidden="true" />
        {copy.booking.confirm.ask(car.operator_name)}
      </Button>
    </>
  )
}

/**
 * The chosen car beside the results on a wide screen: its photos, then booking it or reading about it, without
 * leaving the search. `query` is the page's address, so dates chosen here keep the filters. `closePath` is given
 * when the renter chose this car.
 */
export default function CarPanel({ car, query, closePath }) {
  const name = [carName(car, car.class?.name), car.year].filter(Boolean).join(' · ')
  const path = carPath(car)
  return (
    <aside
      aria-label={text.label(name)}
      className="sticky top-24 hidden max-h-[calc(100dvh-7rem)] flex-col gap-4 overflow-y-auto rounded-panel border border-separator bg-surface p-4 shadow-2 wide:flex"
    >
      <CarGallery paths={car.photo_paths} name={name} isShort />
      <Heading car={car} name={name} closePath={closePath} />
      <PanelViews
        book={<BookView car={car} query={query} />}
        details={
          <>
            <CarSpecs car={car} />
            {path && (
              <Button href={withParams(path, carriedChoices(query))} variant="plain">
                {text.fullPage}
              </Button>
            )}
          </>
        }
      />
    </aside>
  )
}
