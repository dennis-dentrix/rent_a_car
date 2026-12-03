'use client'

import { attempt } from '@/lib/attempt'
import { useRouter } from 'next/navigation'
import { useRef, useState, useTransition } from 'react'
import { FUEL_LEVELS, MIN_INSPECTION_PHOTOS } from '@carvo/shared'
import Alert from '@/components/Alert'
import Button from '@/components/Button'
import ChecklistField from '@/components/ChecklistField'
import TextField from '@/components/Field'
import Panel from '@/components/Panel'
import PhotoPicker from '@/components/PhotoPicker'
import { isBroken } from '@/components/PhotoTile'
import Select from '@/components/Select'
import TextArea from '@/components/TextArea'
import Waiting from '@/components/Waiting'
import { copy } from '@/copy/en'
import { submitInspection, uploadPhotos } from '@/lib/inspection-upload'
import { savedPhotos } from '@/lib/inspections'
import { useStaged } from '@/lib/use-file-queue'
import { reportFraction } from '@/lib/waiting'

const text = copy.inspections.form

const MOST_PHOTOS = 20
const anyPicture = () => null

const fuelOptions = [
  { value: '', label: text.chooseFuel },
  ...FUEL_LEVELS.map((value) => ({ value, label: copy.inspections.fuel[value] })),
]

// Sends the form. A refusal leaves every answer and photo where it was.
function useSubmit({ photos, ...target }) {
  const router = useRouter()
  const [problem, setProblem] = useState(null)
  const [isSaving, startSaving] = useTransition()
  const [stage, setStage] = useState({ label: text.saving, fraction: 0 })
  const controller = useRef(null)
  const onStage = (name, done, total) =>
    setStage({ label: text.stages[name](done, total), fraction: reportFraction(name, done, total) })
  const submit = (event) => {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    if (photos.length < MIN_INSPECTION_PHOTOS) {
      return setProblem(text.problems.photos(MIN_INSPECTION_PHOTOS))
    }
    setProblem(null)
    controller.current = new AbortController()
    const { signal } = controller.current
    startSaving(async () => {
      const options = { ...target, photos, onStage, signal }
      const result = await attempt(() => submitInspection(formData, options), { error: 'save' })
      if (result.id) return router.push(`/console/inspections/${result.id}`)
      // Photos that did not upload say so themselves.
      if (!signal.aborted && !result.failed) {
        setProblem(result.message ?? text.problems[result.error])
      }
    })
  }
  const stop = () => controller.current?.abort()
  return { submit, stop, problem, isSaving, stage }
}

function Readings({ report }) {
  return (
    <Panel title={text.readings}>
      <div className="grid gap-4 md:grid-cols-2">
        <TextField
          label={text.mileage}
          name="mileage_km"
          type="number"
          min="0"
          inputMode="numeric"
          defaultValue={report?.mileage_km}
          required
        />
        <Select
          label={text.fuel}
          name="fuel_level"
          options={fuelOptions}
          defaultValue={report?.fuel_level}
          required
        />
      </div>
    </Panel>
  )
}

function Condition({ report }) {
  return (
    <Panel title={text.checks}>
      <ChecklistField values={report?.checklist} />
      <label className="mt-4 flex min-h-touch items-center gap-3">
        <input
          type="checkbox"
          name="damage_noted"
          defaultChecked={report?.damage_noted}
          className="h-5 w-5 accent-primary"
        />
        {text.damage}
      </label>
      <TextArea
        label={text.notes}
        name="condition_notes"
        defaultValue={report?.condition_notes ?? ''}
        maxLength={2000}
        rows={3}
      />
    </Panel>
  )
}

// The photos of the report, each of which can be sent again on its own.
function usePhotos(bookingId, report) {
  const saved = report ? savedPhotos(report) : []
  const { items: photos, add, remove, update } = useStaged(anyPicture, saved)
  const retry = async (photo) => {
    update(photo.id, { status: 'uploading' })
    const result = await attempt(() => uploadPhotos([photo], { bookingId, update }))
    // A refusal for links, or no connection, never reached the photo's own mark.
    if (result.message || result.error) update(photo.id, { status: 'failed' })
  }
  return { photos, add: (files) => add(files, MOST_PHOTOS), remove, update, retry }
}

/** The handover inspection a company fills in beside the car, or corrects when `report` is given. */
export default function InspectionForm({ bookingId, type, report }) {
  const { photos, add, remove, update, retry } = usePhotos(bookingId, report)
  const target = { bookingId, type, report, photos, update }
  const { submit, stop, problem, isSaving, stage } = useSubmit(target)
  const label = report ? text.saveChanges : text.save
  const broken = isSaving ? 0 : photos.filter(isBroken).length
  const isRetrying = !isSaving && photos.some((photo) => photo.status === 'uploading')
  const alert = broken ? text.problems.broken(broken) : problem
  return (
    <form onSubmit={submit} className="flex flex-col gap-5">
      <Readings report={report} />
      <Condition report={report} />
      <Panel title={text.photos} hint={text.photosHint(MIN_INSPECTION_PHOTOS)}>
        <PhotoPicker
          photos={photos}
          isLocked={isSaving}
          onAdd={add}
          onRemove={remove}
          onRetry={retry}
        />
      </Panel>
      {alert && <Alert tone="error" title={alert} />}
      <Button type="submit" isLoading={isSaving} disabled={isRetrying}>
        {isSaving ? text.saving : label}
      </Button>
      <Waiting isActive={isSaving} label={stage.label} fraction={stage.fraction} onCancel={stop} />
    </form>
  )
}
