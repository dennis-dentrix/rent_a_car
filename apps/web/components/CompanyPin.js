'use client'

import { useState, useTransition } from 'react'
import { LocateFixed } from 'lucide-react'
import { setPinAction } from '@/app/console/actions'
import Alert from '@/components/Alert'
import Button from '@/components/Button'
import CompanyMap from '@/components/CompanyMap'
import TextField from '@/components/Field'
import Panel from '@/components/Panel'
import { copy } from '@/copy/en'
import { attempt } from '@/lib/attempt'
import { parsePin } from '@/lib/pin'
import { askPosition } from '@/lib/use-position'

const text = copy.location.pin

// Saves a pin (or null to remove it) and says what happened.
function usePinSave() {
  const [note, setNote] = useState(null)
  const [isSaving, start] = useTransition()
  const save = (find) =>
    start(async () => {
      const pin = await Promise.resolve(find()).catch(() => undefined)
      if (pin === undefined) return setNote({ tone: 'error', title: text.unavailable })
      const result = await attempt(() => setPinAction(pin))
      setNote(
        result.error
          ? { tone: 'error', title: result.error }
          : { tone: 'success', title: text.saved },
      )
    })
  return { note, setNote, isSaving, save }
}

function PasteForm({ onPin, onUnreadable, isSaving }) {
  const [typed, setTyped] = useState('')
  const submit = (event) => {
    event.preventDefault()
    const pin = parsePin(typed)
    return pin ? onPin(pin) : onUnreadable()
  }
  return (
    <form onSubmit={submit} className="flex flex-col items-start gap-2">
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
      <Button type="submit" variant="tonal" size="compact" disabled={isSaving}>
        {text.save}
      </Button>
    </form>
  )
}

/** The company pins where it is: from this device's location, or a pasted Google Maps address. */
export default function CompanyPin({ company }) {
  const { note, setNote, isSaving, save } = usePinSave()
  const { latitude, longitude } = company
  const pin =
    latitude === null ? null : { latitude: Number(latitude), longitude: Number(longitude) }
  return (
    <Panel title={text.title} hint={text.hint}>
      <div className="flex flex-col gap-3">
        {pin ? (
          <CompanyMap pin={pin} name={company.business_name} />
        ) : (
          <p className="text-cell text-label-2">{text.none}</p>
        )}
        {note && <Alert tone={note.tone} title={note.title} />}
        <Button className="self-start" onClick={() => save(askPosition)} isLoading={isSaving}>
          <LocateFixed size={18} aria-hidden="true" />
          {text.here}
        </Button>
        <PasteForm
          isSaving={isSaving}
          onPin={(found) => save(() => found)}
          onUnreadable={() => setNote({ tone: 'error', title: text.unreadable })}
        />
        {pin && (
          <Button
            variant="plain"
            size="compact"
            className="self-start"
            onClick={() => save(() => null)}
          >
            {text.remove}
          </Button>
        )}
      </div>
    </Panel>
  )
}
