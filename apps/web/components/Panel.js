import { ChevronDown } from '@/components/icons'
import { cx } from '@/lib/cx'

// The browser's own disclosure: it works from the keyboard and needs no script. A section with nothing left to do
// starts folded. A page refreshed underneath it leaves it as the person set it, until it becomes done.
function Disclosure({ title, hint, className, headClass, isDone = false, children }) {
  return (
    <details open={!isDone} className={cx('group', className)}>
      <summary
        className={cx(
          'flex min-h-touch cursor-pointer list-none items-center justify-between gap-3 [&::-webkit-details-marker]:hidden',
          headClass,
        )}
      >
        <span>
          <h2 className="text-section">{title}</h2>
          {hint && <span className="block text-meta text-label-2">{hint}</span>}
        </span>
        <ChevronDown
          size={20}
          className="shrink-0 text-label-2 transition-transform duration-fast group-open:rotate-180"
          aria-hidden="true"
        />
      </summary>
      {children}
    </details>
  )
}

const CARD = 'overflow-hidden rounded-panel border border-separator bg-surface shadow-1'

/** A section with no card of its own, such as a list that already is one, that can be folded away. */
export function Fold({ title, hint, isDone, children }) {
  return (
    <Disclosure title={title} hint={hint} isDone={isDone}>
      <div className="pt-3">{children}</div>
    </Disclosure>
  )
}

/**
 * A white card with an optional heading row. `isFlush` lets a table or list run to its edges. `isCollapsible` lets
 * the person fold the card down to its heading, and `isDone` folds it to begin with.
 */
export default function Panel(props) {
  const { title, hint, action, isFlush = false, isCollapsible, isDone, children } = props
  const body = <div className={cx(!isFlush && 'p-5', isFlush && title && 'pt-3')}>{children}</div>
  if (isCollapsible) {
    return (
      <Disclosure title={title} hint={hint} isDone={isDone} className={CARD} headClass="px-5 py-3">
        {body}
      </Disclosure>
    )
  }
  return (
    <section className={CARD}>
      {title && (
        <header className="flex flex-wrap items-center justify-between gap-3 px-5 pb-1 pt-4">
          <div>
            <h2 className="text-section">{title}</h2>
            {hint && <p className="text-meta text-label-2">{hint}</p>}
          </div>
          {action}
        </header>
      )}
      {body}
    </section>
  )
}
