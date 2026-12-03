import { ImagePlus } from '@/components/icons'
import { MIN_INSPECTION_PHOTOS } from '@carvo/shared'
import PhotoTile from '@/components/PhotoTile'
import { copy } from '@/copy/en'

const text = copy.inspections.form

/**
 * Photos chosen or taken on the spot, shown at once and removable before the report is saved. `isLocked` while they
 * are being saved.
 */
export default function PhotoPicker({ photos, isLocked, onAdd, onRemove, onRetry }) {
  const add = (event) => {
    onAdd([...event.target.files])
    event.target.value = ''
  }
  return (
    <div className="flex flex-col gap-3">
      <ul className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {photos.map((photo, index) => (
          <PhotoTile
            key={photo.id}
            photo={photo}
            number={index + 1}
            isLocked={isLocked}
            onRemove={onRemove}
            onRetry={onRetry}
          />
        ))}
        <li>
          <label className="flex aspect-[4/3] cursor-pointer flex-col items-center justify-center gap-2 rounded-card border border-dashed border-separator bg-bg-grouped text-meta font-bold text-primary focus-within:ring-2 focus-within:ring-accent">
            <ImagePlus size={22} aria-hidden="true" />
            {text.addPhotos}
            <input type="file" accept="image/*" multiple onChange={add} className="sr-only" />
          </label>
        </li>
      </ul>
      <p role="status" className="text-footnote text-label-2">
        {text.photoCount(photos.length, MIN_INSPECTION_PHOTOS)}
      </p>
    </div>
  )
}
