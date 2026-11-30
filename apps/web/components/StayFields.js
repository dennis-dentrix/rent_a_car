'use client'

import DatesField from '@/components/DatesField'
import SegmentedControl from '@/components/SegmentedControl'
import { copy } from '@/copy/en'
import { wantsChauffeur } from '@/lib/stay-query'

const text = copy.booking.stay
const DRIVERS = [
  { value: 'self_drive', label: text.selfDrive },
  { value: 'chauffeur_driven', label: text.chauffeur },
]

function DriverChoice({ car, query, onChange }) {
  if (car.chauffeur_option !== 'both') {
    const only = copy.carFacts.chauffeur[car.chauffeur_option]
    return only ? <p className="text-callout text-label-2">{only}</p> : null
  }
  return (
    <SegmentedControl
      label={text.driver}
      options={DRIVERS}
      value={wantsChauffeur(query) ? 'chauffeur_driven' : 'self_drive'}
      onChange={onChange}
    />
  )
}

/**
 * Dates, times, and driver for one car. `trip` is what `useCarStay` gives; `needsDates` opens the picker and says
 * why.
 */
export default function StayFields({ car, query, trip, needsDates, onPicked }) {
  const { stay, setStay, price } = trip
  const change = (part) => {
    const next = { ...stay, ...part }
    setStay(next)
    onPicked?.()
    if (part.start === null) price(next)
  }
  return (
    <>
      <div className="overflow-hidden rounded-card border border-separator bg-surface">
        <DatesField
          stay={stay}
          onChange={change}
          onDone={() => price(stay)}
          error={needsDates ? text.needDates : ''}
        />
      </div>
      <DriverChoice car={car} query={query} onChange={(service) => price(stay, service)} />
    </>
  )
}
