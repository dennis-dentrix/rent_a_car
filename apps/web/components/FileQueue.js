import { FileText, X } from '@/components/icons'
import Button from '@/components/Button'
import ProgressBar from '@/components/ProgressBar'
import Waiting from '@/components/Waiting'
import { copy } from '@/copy/en'
import { fileFraction } from '@/lib/waiting'

const text = copy.uploads
const IN_HAND = ['preparing', 'uploading', 'processing']
// Where one photo has got to, in words; a failure says why.
function Status({ item, errors }) {
  if (['refused', 'failed'].includes(item.status)) {
    return <p className="text-meta text-error">{item.message ?? errors[item.problem]}</p>
  }
  return <p className="text-meta text-label-2">{text.stages[item.status](item.percent ?? 0)}</p>
}

// A picture shows itself; a document shows its name.
function Preview({ item }) {
  if (!item.file.type.startsWith('image/')) {
    return (
      <span className="flex h-full flex-col items-center justify-center gap-2 px-2 text-center text-meta">
        <FileText size={24} aria-hidden="true" />
        <span className="line-clamp-2 break-all">{item.file.name}</span>
      </span>
    )
  }
  // A picture still on this device has no address the image optimiser could fetch.
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={item.url} alt={item.file.name} className="h-full w-full object-cover" />
}

function Entry({ item, errors, isBusy, onRemove }) {
  return (
    <li className="flex flex-col gap-2">
      <div className="relative aspect-[4/3] overflow-hidden rounded-card bg-fill">
        <Preview item={item} />
        {!isBusy && (
          <button
            type="button"
            onClick={() => onRemove(item)}
            aria-label={text.discard(item.file.name)}
            className="absolute right-2 top-2 flex min-h-touch min-w-touch items-center justify-center rounded-control bg-surface shadow-1"
          >
            <X size={16} aria-hidden="true" />
          </button>
        )}
      </div>
      {IN_HAND.includes(item.status) && (
        <ProgressBar fraction={fileFraction(item)} label={text.progress(item.file.name)} />
      )}
      <Status item={item} errors={errors} />
    </li>
  )
}

/**
 * Files chosen but not yet saved: look at them, take any out, then send them. `queue` is from `useFileQueue`;
 * `errors` says each kind of refusal in the words of what is being sent.
 */
export default function FileQueue({ queue, errors }) {
  const { items, remove, upload, stop, isBusy, waiting, batch } = queue
  if (!items.length) return null
  return (
    <section aria-label={text.queue} className="flex flex-col gap-3">
      <h3 className="text-cell font-bold">{text.queue}</h3>
      <ul aria-live="polite" className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {items.map((item) => (
          <Entry key={item.id} item={item} errors={errors} isBusy={isBusy} onRemove={remove} />
        ))}
      </ul>
      <Waiting
        isActive={isBusy}
        label={text.count(Math.min(batch.done + 1, batch.total), batch.total)}
        fraction={batch.fraction}
        onCancel={stop}
      />
      {isBusy && <p className="text-meta text-label-2">{text.stay}</p>}
      {waiting > 0 && (
        <Button onClick={upload} isLoading={isBusy} className="self-start">
          {isBusy ? text.adding : text.send(waiting)}
        </Button>
      )}
    </section>
  )
}
