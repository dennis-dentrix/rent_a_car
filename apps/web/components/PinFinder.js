'use client'

import { useState } from 'react'
import { LocateFixed, Search } from '@/components/icons'
import { findPlaceAction } from '@/app/console/actions'
import Button from '@/components/Button'
import PlaceField from '@/components/PlaceField'
import { copy } from '@/copy/en'
import { attempt } from '@/lib/attempt'
import { parsePin } from '@/lib/pin'
import { askPosition } from '@/lib/use-position'

const text = copy.location.pin

// A pasted Google Maps link or pair of coordinates is offered in the same list as the places.
const pasted = (typed) =>
  parsePin(typed) ? [{ value: 'pasted', label: typed.trim(), detail: text.show }] : []

// One box for the name of the place, a Google Maps link, or coordinates. `onFound` is given the point chosen.
function PlaceSearch({ onFound, onProblem }) {
  const [typed, setTyped] = useState('')
  const [isFinding, setFinding] = useState(false)
  const choose = async (place) => {
    if (place.id === 'known-pasted') return onFound(parsePin(place.label))
    setFinding(true)
    const result = await attempt(() => findPlaceAction(place.id))
    setFinding(false)
    return result.error ? onProblem(result.error) : onFound(result.data)
  }
  return (
    <>
      <div className="overflow-hidden rounded-card border border-separator">
        <PlaceField
          icon={Search}
          label={text.search}
          placeholder={text.searchExample}
          known={pasted(typed)}
          value={typed}
          onChange={setTyped}
          onPick={choose}
          hint={text.searchHint}
        />
      </div>
      {isFinding && (
        <p role="status" className="text-footnote text-label-2">
          {text.finding}
        </p>
      )}
    </>
  )
}

/**
 * Two ways to say where a company is: name or paste the place, or use this device's location. `onFound(pin)` is given
 * the point to check; `onProblem(message)` says why there is none.
 */
export default function PinFinder({ onFound, onProblem }) {
  const here = () => askPosition().then(onFound, () => onProblem(text.unavailable))
  return (
    <div className="flex flex-col gap-2">
      <PlaceSearch onFound={onFound} onProblem={onProblem} />
      <Button variant="plain" size="compact" className="self-start" onClick={here}>
        <LocateFixed size={18} aria-hidden="true" />
        {text.here}
      </Button>
    </div>
  )
}
