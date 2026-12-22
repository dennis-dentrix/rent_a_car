import { formatShortDate } from '@fika/shared'
import { Star } from '@/components/icons'
import { copy } from '@/copy/en'
import { cx } from '@/lib/cx'
import EmptyState from '@/components/EmptyState'

const text = copy.reviews

export function Stars({ rating }) {
  return (
    <span role="img" aria-label={text.stars(rating)} className="inline-flex gap-0.5">
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          size={16}
          isFilled={n <= rating}
          className={cx(n <= rating ? 'text-mark-pin' : 'text-separator')}
          aria-hidden="true"
        />
      ))}
    </span>
  )
}

/** The newest ratings of a car, without names. */
export default function CarReviews({ reviews }) {
  if (!reviews.length) return <EmptyState variant="inline" icon={Star} title={text.none} />
  return (
    <ul className="flex flex-col divide-y divide-separator">
      {reviews.map((review) => (
        <li key={review.id} className="flex flex-col gap-1 py-3">
          <div className="flex items-center justify-between gap-3">
            <Stars rating={review.rating} />
            <span className="text-footnote text-label-3">{formatShortDate(review.created_at)}</span>
          </div>
          {review.comment && <p className="text-callout">{review.comment}</p>}
        </li>
      ))}
    </ul>
  )
}
