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

// The point found but not yet saved, and saving or removing it.
function usePinDraft() {
  const [draft, setDraft] = useState(null)
  const [note, setNote] = useState(null)
  const [isSaving, start] = useTransition()
  const found = (pin) => {
    setNote(null)
    setDraft(pin)
  }
  const problem = (title) => setNote({ tone: 'error', title })
  const save = (pin) =>
    start(async () => {
      const result = await attempt(() => setPinAction(pin))
      if (result.error) return problem(result.error)
      setDraft(null)
      setNote({ tone: 'success', title: text.saved })
    })
  return { draft, note, isSaving, found, problem, save, cancel: () => setDraft(null) }
}

// A found point is shown on the map first, so a wrong place is never published unseen.
function Draft({ pin, name, isSaving, onSave, onCancel }) {
  return (
    <section aria-live="polite" className="flex flex-col gap-2 rounded-card bg-bg-grouped p-3">
      <h3 className="text-cell font-bold">{text.check}</h3>
      <CompanyMap pin={pin} name={name} />
      <div className="flex flex-wrap gap-2">
        <Button size="compact" onClick={onSave} isLoading={isSaving}>
          {text.save}
        </Button>
        <Button size="compact" variant="plain" onClick={onCancel} disabled={isSaving}>
          {text.cancel}
        </Button>
      </div>
    </section>
  )
}

const savedPin = ({ latitude, longitude }) =>
  latitude === null ? null : { latitude: Number(latitude), longitude: Number(longitude) }

/** The company pins where it is: it finds the place, checks it on the map, and saves it. */
export default function CompanyPin({ company }) {
  const { draft, note, isSaving, found, problem, save, cancel } = usePinDraft()
  const pin = savedPin(company)
  const name = company.business_name
  return (
    <Panel title={text.title} hint={text.hint}>
      <div className="flex flex-col gap-3">
        {pin && !draft && <CompanyMap pin={pin} name={name} />}
        {!pin && !draft && <p className="text-cell text-label-2">{text.none}</p>}
        {note && <Alert tone={note.tone} title={note.title} />}
        {draft && (
          <Draft
            pin={draft}
            name={name}
            isSaving={isSaving}
            onSave={() => save(draft)}
            onCancel={cancel}
          />
        )}
        <PinFinder onFound={found} onProblem={problem} />
        {pin && (
          <Button variant="plain" size="compact" className="self-start" onClick={() => save(null)}>
            {text.remove}
          </Button>
        )}
      </div>
    </Panel>
  )
}
