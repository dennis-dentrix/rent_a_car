import Link from 'next/link'
import { MessageCircle, X } from '@/components/icons'
import Button from '@/components/Button'
import CarBooking from '@/components/CarBooking'
import CarHeading from '@/components/CarHeading'
import CarReviews from '@/components/CarReviews'
import CarSpecs from '@/components/CarSpecs'
import CompanyMap from '@/components/CompanyMap'
import Distance from '@/components/Distance'
import PanelGallery from '@/components/PanelGallery'
import PanelTabs from '@/components/PanelTabs'
import SaveButton from '@/components/SaveButton'
import { copy } from '@/copy/en'
import { carName } from '@/lib/car-facts'
import { carPhotos } from '@/lib/car-photos'
import { carPath } from '@/lib/live-cars'
import { withParams } from '@/lib/query'
import { carriedChoices } from '@/lib/stay-query'

const text = copy.liveCars.panel

function Close({ href }) {
  return (
    <Link
      href={href}
      scroll={false}
      aria-label={text.close}
      className="state-layer inline-flex min-h-touch min-w-touch items-center justify-center self-start rounded-pill bg-fill"
    >
      <X size={20} aria-hidden="true" />
    </Link>
  )
}

function RentView({ car, query }) {
  const choices = carriedChoices(query)
  return (
    <>
      {car.pin && (
        <>
          <Distance pin={car.pin} />
          <CompanyMap pin={car.pin} name={car.operator_name} />
        </>
      )}
      <CarBooking
        key={`${car.id}-${query.start}-${query.end}`}
        car={car}
        query={query}
        isPassed={false}
        isSideBySide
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

const tabsFor = ({ car, query, reviews }) => {
  const path = carPath(car)
  const info = (
    <>
      <CarSpecs car={car} />
      {path && (
        <Button href={withParams(path, carriedChoices(query))} variant="plain">
          {text.fullPage}
        </Button>
      )}
    </>
  )
  return [
    { id: 'rent', label: text.rent, content: <RentView car={car} query={query} /> },
    { id: 'info', label: text.info, content: info },
    { id: 'reviews', label: copy.reviews.tab, content: <CarReviews reviews={reviews} /> },
  ]
}

/**
 * The chosen car beside the results on a wide screen: its photos, then booking it or reading about it, without
 * leaving the search. `query` is the page's address, so dates chosen here keep the filters.
 */
export default function CarPanel({ car, query, closePath, reviews }) {
  const name = [carName(car, car.class?.name), car.year].filter(Boolean).join(' · ')
  return (
    <aside
      aria-label={text.label(name)}
      className="sticky top-4 hidden max-h-[calc(100dvh-2rem)] flex-col gap-4 overflow-y-auto rounded-panel border border-separator bg-surface p-5 shadow-2 xl:flex"
    >
      <Close href={closePath} />
      <PanelGallery photos={carPhotos(car, name)} />
      <CarHeading car={car} action={<SaveButton carId={car.id} name={name} />} />
      <PanelTabs label={text.views} tabs={tabsFor({ car, query, reviews })} />
    </aside>
  )
}
