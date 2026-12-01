import Price from '@/components/Price'
import { copy } from '@/copy/en'
import { cx } from '@/lib/cx'

// The one card for anything listed to hire, a particular car or a car type (owner, 30 November 2026): marks along
// the top, the picture, a small line over the name with the daily price beside it, and the facts under a rule.

function Title({ eyebrow, title, price }) {
  return (
    <div className="flex items-end justify-between gap-3">
      <div className="min-w-0">
        <p className="truncate text-caption uppercase text-label-3">{eyebrow}</p>
        <h3 className="truncate text-headline">{title}</h3>
      </div>
      {price > 0 && (
        <p className="shrink-0 text-headline">
          <Price kes={price} className="align-baseline" />{' '}
          <span className="text-footnote font-normal text-label-3">{copy.liveCars.perDay}</span>
        </p>
      )}
    </div>
  )
}

// Each fact is { key, icon, value, label }; `label` is read out where the value alone would not say what it is.
function Facts({ facts }) {
  if (!facts.length) return null
  return (
    <ul className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 border-t border-separator pt-3 text-footnote text-label-3">
      {facts.map(({ key, icon: Icon, value, label }) => (
        <li key={key} className="flex items-center gap-1 whitespace-nowrap">
          <Icon size={16} className="shrink-0 text-primary" aria-hidden="true" />
          <span>{value}</span>
          {label && <span className="sr-only">{label}</span>}
        </li>
      ))}
    </ul>
  )
}

/**
 * `badges` go along the top, `picture` fills the frame, `note` sits under the price, and `children` are what lies
 * over or under the card: its links, a button in the corner, an action at the foot.
 */
export default function ListingCard({
  badges,
  picture,
  note,
  facts,
  isChosen,
  children,
  ...title
}) {
  return (
    <div
      data-chosen={Boolean(isChosen)}
      className={cx(
        'relative flex h-full flex-col rounded-panel border border-separator bg-surface transition-shadow duration-standard hover:shadow-2',
        isChosen && 'xl:border-primary xl:shadow-2',
      )}
    >
      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="flex min-h-8 flex-wrap items-center gap-2 pr-10">{badges}</div>
        <div className="card-picture relative aspect-[16/9] overflow-hidden rounded-card bg-fill">
          {picture}
        </div>
        <Title {...title} />
        {note}
        <div className="mt-auto">
          <Facts facts={facts} />
        </div>
      </div>
      {children}
    </div>
  )
}
