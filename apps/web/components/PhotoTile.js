import { CircleAlert, CircleCheck, X } from '@/components/icons'
import Spinner from '@/components/Spinner'
import { copy } from '@/copy/en'
import { cx } from '@/lib/cx'

const text = copy.inspections.form

export const isBroken = ({ status }) => status === 'failed' || status === 'unreadable'

// What went wrong, over the picture it went wrong with. A file that is not a picture can only be removed.
function Problem({ photo, number, onRetry }) {
  return (
    <div className="absolute inset-x-0 bottom-0 flex flex-col items-center gap-1.5 bg-surface p-2 text-center">
      <p className="flex items-center gap-1.5 text-footnote font-semibold text-error">
        <CircleAlert size={16} className="shrink-0" aria-hidden="true" />
        {text.photoProblems[photo.status]}
      </p>
      {photo.status === 'failed' && (
        <button
          type="button"
          onClick={() => onRetry(photo)}
          aria-label={text.retryNamed(number)}
          className="min-h-compact w-full rounded-pill bg-error-bg px-3 text-footnote font-bold text-error"
        >
          {text.retryPhoto}
        </button>
      )}
    </div>
  )
}

function Progress({ status }) {
  if (status !== 'uploading' && status !== 'sent') return null
  return (
    <span className="absolute bottom-2 left-2 flex items-center gap-1.5 rounded-pill bg-surface px-2.5 py-1 text-footnote font-semibold shadow-1">
      {status === 'sent' ? (
        <CircleCheck size={14} isFilled className="text-success" aria-hidden="true" />
      ) : (
        <Spinner size={14} />
      )}
      {text.photoStates[status]}
    </span>
  )
}

/** One chosen photo: where it has got to, and the ways to take it out or send it again. */
export default function PhotoTile({ photo, number, isLocked, onRemove, onRetry }) {
  return (
    <li
      className={cx(
        'relative aspect-[4/3] overflow-hidden rounded-card bg-fill',
        isBroken(photo) && 'ring-2 ring-error',
      )}
    >
      {/* A picture still on this device has no address the image optimiser could fetch. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={photo.url} alt="" className="h-full w-full object-cover" />
      {!isLocked && (
        <button
          type="button"
          onClick={() => onRemove(photo)}
          aria-label={text.removePhoto(number)}
          // The invisible edge keeps the target big enough for a thumb while the button stays small on the picture.
          className="absolute right-2 top-2 flex size-8 items-center justify-center rounded-pill bg-surface shadow-2 transition-transform duration-fast after:absolute after:-inset-1.5 active:scale-[0.95]"
        >
          <X size={18} aria-hidden="true" />
        </button>
      )}
      {isBroken(photo) ? (
        <Problem photo={photo} number={number} onRetry={onRetry} />
      ) : (
        <Progress status={photo.status} />
      )}
    </li>
  )
}
