'use client'

import { useState, useTransition } from 'react'
import { setPinAction } from '@/app/console/actions'
import Alert from '@/components/Alert'
import Button from '@/components/Button'
import CompanyMap from '@/components/CompanyMap'
import Panel from '@/components/Panel'
import PinFinder from '@/components/PinFinder'
import { copy } from '@/copy/en'
import { attempt } from '@/lib/attempt'

const text = copy.location.pin

// Whether the pin is being changed, the point found but not yet saved, and saving or removing it.
function usePinDraft() {
  const [isChanging, setIsChanging] = useState(false)
  const [draft, setDraft] = useState(null)
  const [note, setNote] = useState(null)
  const [isSaving, start] = useTransition()
  const show = (next) => {
    setNote(null)
    setDraft(next)
  }
  const problem = (title) => setNote({ tone: 'error', title })
  const save = (pin) =>
    start(async () => {
      const result = await attempt(() => setPinAction(pin))
      if (result.error) return problem(result.error)
      show(null)
      setIsChanging(false)
      setNote({ tone: 'success', title: pin ? text.saved : text.removed })
    })
  const change = (next) => {
    show(null)
    setIsChanging(next)
  }
  return { isChanging, change, draft, show, note, isSaving, problem, save }
}

// A found point is shown on the map first, so a wrong place is never published unseen.
function Draft({ name, state }) {
  const { draft, isSaving, save, show } = state
  return (
    <section aria-live="polite" className="flex flex-col gap-2">
      <h3 className="text-cell font-bold">{text.check}</h3>
      <CompanyMap pin={draft} name={name} />
      <div className="flex flex-wrap gap-4">
        <Button size="compact" onClick={() => save(draft)} isLoading={isSaving}>
          {text.save}
        </Button>
        <Button size="compact" variant="plain" onClick={() => show(null)} disabled={isSaving}>
          {text.cancel}
        </Button>
      </div>
    </section>
  )
}

// Finding a new point. Where one is already saved, it can also be kept or taken away.
function Change({ hasPin, state }) {
  const { show, problem, change, save, isSaving } = state
  return (
    <>
      <PinFinder onFound={show} onProblem={problem} />
      {hasPin && (
        <div className="flex flex-wrap justify-between gap-4 border-t border-separator pt-2">
          <Button size="compact" variant="plain" onClick={() => change(false)}>
            {text.keep}
          </Button>
          <Button size="compact" variant="plain" onClick={() => save(null)} isLoading={isSaving}>
            {text.remove}
          </Button>
        </div>
      )}
    </>
  )
}

const savedPin = ({ latitude, longitude }) =>
  latitude === null ? null : { latitude: Number(latitude), longitude: Number(longitude) }

function Saved({ pin, name, onChange }) {
  return (
    <>
      <CompanyMap pin={pin} name={name} />
      <Button variant="tonal" size="compact" className="self-start" onClick={onChange}>
        {text.change}
      </Button>
    </>
  )
}

/**
 * Where the company is. It shows one thing at a time: the saved place, the way to find one, or the found point to
 * check before saving.
 */
export default function CompanyPin({ company }) {
  const state = usePinDraft()
  const pin = savedPin(company)
  const name = company.business_name
  const isFinding = !pin || state.isChanging
  return (
    <Panel title={text.title} hint={text.hint}>
      <div className="flex flex-col gap-3">
        {state.note && <Alert tone={state.note.tone} title={state.note.title} />}
        {state.draft && <Draft name={name} state={state} />}
        {!state.draft && isFinding && <Change hasPin={Boolean(pin)} state={state} />}
        {!state.draft && !isFinding && (
          <Saved pin={pin} name={name} onChange={() => state.change(true)} />
        )}
      </div>
    </Panel>
  )
}
