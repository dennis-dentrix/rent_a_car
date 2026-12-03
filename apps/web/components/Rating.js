import { Star } from '@/components/icons'
import { copy } from '@/copy/en'

/** What renters rated a car: the average and how many. Nothing is shown before the first rating. */
export default function Rating({ rating }) {
  if (!rating) return null
  return (
    <span className="num inline-flex items-center gap-1 rounded-control border border-separator px-2 py-1 text-footnote">
      <Star size={14} isFilled className="text-mark-pin" aria-hidden="true" />
      <span className="font-bold">{rating.average.toFixed(1)}</span>
      <span className="text-label-3">({rating.count})</span>
      <span className="sr-only">{copy.reviews.label}</span>
    </span>
  )
}
