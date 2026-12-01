'use client'

import { useState } from 'react'
import { ExternalLink, LocateFixed, Search } from 'lucide-react'
import { findPlaceAction } from '@/app/console/actions'
import Button from '@/components/Button'
import TextField from '@/components/Field'
import PlaceField from '@/components/PlaceField'
import { copy } from '@/copy/en'
import { attempt } from '@/lib/attempt'
import { parsePin } from '@/lib/pin'
import { askPosition } from '@/lib/use-position'

const text = copy.location.pin

// Type the name of the place and choose it; its point is then looked up.
function PlaceSearch({ onFound, onProblem }) {
  const [typed, setTyped] = useState('')
  const [isFinding, setFinding] = useState(false)
  const choose = async (place) => {
    setFinding(true)
    const result = await attempt(() => findPlaceAction(place.id))
    setFinding(false)
    return result.error ? onProblem(result.error) : onFound(result.data)
  }
  return (
    <div className="flex flex-col gap-1">
      <div className="overflow-hidden rounded-card border border-separator">
        <PlaceField
          icon={Search}
          label={text.search}
          placeholder={text.searchExample}
          known={[]}
          value={typed}
          onChange={setTyped}
          onPick={choose}
          hint={text.searchHint}
        />
      </div>
      <p role="status" className="text-footnote text-label-2">
        {isFinding ? text.finding : text.searchHint}
      </p>
    </div>
  )
}

// For a spot the search does not know: copy its numbers from Google Maps.
function PasteForm({ onFound, onProblem }) {
  const [typed, setTyped] = useState('')
  const submit = (event) => {
    event.preventDefault()
    const pin = parsePin(typed)
    return pin ? onFound(pin) : onProblem(text.unreadable)
  }
  return (
    <form onSubmit={submit} className="flex flex-col items-start gap-3">
      <ol className="list-decimal pl-5 text-cell text-label-2">
        {text.steps.map((step) => (
          <li key={step}>{step}</li>
        ))}
      </ol>
      <a
        href="https://www.google.com/maps"
        target="_blank"
        rel="noreferrer"
        className="inline-flex min-h-touch items-center gap-2 text-callout font-semibold text-primary"
      >
        <ExternalLink size={16} aria-hidden="true" />
        {text.openMaps}
      </a>
      <div className="w-full">
        <TextField
          label={text.paste}
          name="pin"
          placeholder={text.example}
          value={typed}
          onChange={(event) => setTyped(event.target.value)}
          required
        />
      </div>
      <Button type="submit" variant="tonal" size="compact">
        {text.show}
      </Button>
    </form>
  )
}

/**
 * Three ways to say where a company is: search for the place, use this device's location, or paste its numbers.
 * `onFound(pin)` is given the point to check; `onProblem(message)` says why there is none.
 */
export default function PinFinder({ onFound, onProblem }) {
  const here = () => askPosition().then(onFound, () => onProblem(text.unavailable))
  return (
    <div className="flex flex-col gap-3">
      <PlaceSearch onFound={onFound} onProblem={onProblem} />
      <Button variant="tonal" className="self-start" onClick={here}>
        <LocateFixed size={18} aria-hidden="true" />
        {text.here}
      </Button>
      <details>
        <summary className="min-h-touch cursor-pointer text-callout font-semibold text-primary">
          {text.other}
        </summary>
        <div className="pt-2">
          <PasteForm onFound={onFound} onProblem={onProblem} />
        </div>
      </details>
    </div>
  )
}
