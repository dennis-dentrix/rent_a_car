'use client'

import { Navigation } from '@/components/icons'
import Button from '@/components/Button'
import { copy } from '@/copy/en'
import { usePosition } from '@/lib/use-position'

const text = copy.location

/** Asks for the renter's location, so each car can say how far it is. Gone once it is known. */
export default function DistanceButton() {
  const { position, ask, state } = usePosition()
  if (position) return null
  return (
    <div className="flex flex-col items-start gap-1">
      <Button variant="plain" size="compact" onClick={ask} isLoading={state === 'finding'}>
        <Navigation size={16} aria-hidden="true" />
        {state === 'finding' ? text.finding : text.showDistance}
      </Button>
      {state === 'refused' && (
        <p role="alert" className="text-footnote text-error">
          {text.refused}
        </p>
      )}
    </div>
  )
}
