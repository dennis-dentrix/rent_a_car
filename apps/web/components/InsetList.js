import LinkPending from '@/components/LinkPending'
import Link from 'next/link'
import { ChevronRight } from '@/components/icons'
import { cx } from '@/lib/cx'

// A row that leads to another page spins in place of its arrow while that page loads.
function Chevron({ isLink }) {
  const arrow = <ChevronRight size={18} className="shrink-0 text-label-3" aria-hidden="true" />
  return isLink ? <LinkPending>{arrow}</LinkPending> : arrow
}

function Content({ item }) {
  return (
    <>
      {item.leading}
      {/* On a narrow row a wide status drops below the words instead of squeezing them. */}
      <span className="flex min-w-0 flex-1 flex-wrap items-center gap-x-3 gap-y-1">
        <span className="min-w-0 flex-[1_1_10rem]">
          <span className="block text-cell font-semibold">{item.title}</span>
          {item.detail && <span className="block text-meta text-label-2">{item.detail}</span>}
          {item.preview && (
            <span
              className={cx(
                'block truncate text-cell',
                item.isUnread ? 'font-bold text-label' : 'text-label-2',
              )}
            >
              {item.preview}
            </span>
          )}
        </span>
        {item.trailing}
      </span>
      {(item.href || item.onSelect) && <Chevron isLink={Boolean(item.href)} />}
    </>
  )
}

function Row({ item }) {
  const content = <Content item={item} />
  const classes = cx(
    'state-layer flex min-h-touch w-full items-center gap-3 px-4 py-3 text-left',
    item.isActive && 'bg-accent-subtle',
  )
  if (item.href) {
    return (
      <Link href={item.href} aria-current={item.isActive ? 'page' : undefined} className={classes}>
        {content}
      </Link>
    )
  }
  if (item.onSelect) {
    return (
      <button type="button" onClick={item.onSelect} className={classes}>
        {content}
      </button>
    )
  }
  return <div className={classes}>{content}</div>
}

/** A rounded group with hairline separators: settings, bookings, documents. */
export default function InsetList({ items }) {
  return (
    <ul className="divide-y divide-separator overflow-hidden rounded-panel border border-separator bg-surface">
      {items.map((item) => (
        <li key={item.id}>
          <Row item={item} />
        </li>
      ))}
    </ul>
  )
}
