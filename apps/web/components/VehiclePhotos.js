'use client'

import { attempt } from '@/lib/attempt'
import Image from 'next/image'
import { useState, useTransition } from 'react'
import { ImagePlus, Trash2 } from '@/components/icons'
import { MAX_VEHICLE_PHOTOS, MAX_VEHICLE_PHOTO_BYTES } from '@fika/shared'
import {
  addPhotoAction,
  removePhotoAction,
  requestPhotoUploadAction,
} from '@/app/admin/car-actions'
import Alert from '@/components/Alert'
import ConfirmButton from '@/components/ConfirmButton'
import Panel from '@/components/Panel'
import FileQueue from '@/components/FileQueue'
import { copy } from '@/copy/en'
import { checkPicture, uploadPicture } from '@/lib/upload'
import { useFileQueue } from '@/lib/use-file-queue'
import EmptyState from '@/components/EmptyState'

const text = copy.adminFleet.photos

const sender = (car) => (file, onStage, signal) =>
  uploadPicture(file, {
    maxBytes: MAX_VEHICLE_PHOTO_BYTES,
    shape: { longestSide: 2000 },
    request: (declaration) => requestPhotoUploadAction(car, declaration),
    save: (photo) => addPhotoAction(car, photo),
    onStage,
    signal,
  })

// Without `onRemove` the photo is only shown.
function Photo({ photo, isCover, onRemove }) {
  return (
    <li className="relative aspect-[4/3] overflow-hidden rounded-card bg-fill">
      <Image
        src={photo.url}
        alt=""
        fill
        sizes="(min-width: 768px) 240px, 50vw"
        className="object-cover"
      />
      {isCover && (
        <span className="absolute bottom-2 left-2 rounded-pill bg-surface px-2 text-meta font-bold">
          {text.cover}
        </span>
      )}
      {onRemove && (
        <ConfirmButton
          words={text.confirmRemove}
          onYes={onRemove}
          variant="plain"
          size="compact"
          aria-label={text.remove}
          className="absolute right-2 top-2 bg-surface shadow-1"
        >
          <Trash2 size={16} aria-hidden="true" />
        </ConfirmButton>
      )}
    </li>
  )
}

function AddTile({ isBusy, onPick }) {
  return (
    <li>
      <label className="flex aspect-[4/3] cursor-pointer flex-col items-center justify-center gap-2 rounded-card border border-dashed border-separator bg-bg-grouped text-meta font-bold text-primary focus-within:ring-2 focus-within:ring-accent">
        <ImagePlus size={22} aria-hidden="true" />
        {text.add}
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple
          disabled={isBusy}
          onChange={(event) => {
            onPick([...event.target.files])
            event.target.value = ''
          }}
          className="sr-only"
        />
      </label>
    </li>
  )
}

function useRemoval(car) {
  const [problem, setProblem] = useState(null)
  const [isRemoving, startRemoving] = useTransition()
  const remove = (path) =>
    startRemoving(async () => {
      const result = await attempt(() => removePhotoAction(car, path))
      setProblem(result.error ?? null)
    })
  return { problem, isRemoving, remove }
}

/** A car's photos: choose several, look them over, send them; or remove one. Each is checked by the server. */
export default function VehiclePhotos({ car, photos }) {
  const { problem, isRemoving, remove } = useRemoval(car)
  const check = (file) => checkPicture(file, MAX_VEHICLE_PHOTO_BYTES)
  const queue = useFileQueue({ check, send: sender(car) })
  const room = car.isViewOnly ? 0 : MAX_VEHICLE_PHOTOS - photos.length
  const removal = (path) => (car.isViewOnly ? undefined : () => remove(path))
  return (
    <Panel title={text.title} hint={car.isViewOnly ? null : text.hint(MAX_VEHICLE_PHOTOS)}>
      <div className="flex flex-col gap-3" aria-busy={isRemoving || queue.isBusy}>
        {problem && <Alert tone="error" title={problem} />}
        {photos.length === 0 && (
          <EmptyState
            variant="inline"
            icon={ImagePlus}
            title={car.isViewOnly ? text.none : text.empty}
          />
        )}
        <ul className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {photos.map((photo, index) => (
            <Photo
              key={photo.path}
              photo={photo}
              isCover={index === 0}
              onRemove={removal(photo.path)}
            />
          ))}
          {room > queue.items.length && (
            <AddTile isBusy={queue.isBusy} onPick={(files) => queue.add(files, room)} />
          )}
        </ul>
        <FileQueue queue={queue} errors={text.errors} />
      </div>
    </Panel>
  )
}
