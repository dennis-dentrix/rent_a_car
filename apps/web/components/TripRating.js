import { Stars } from '@/components/CarReviews'
import ReviewForm from '@/components/ReviewForm'
import { copy } from '@/copy/en'

const RATEABLE = ['returned', 'closed']

/** On a booking whose car is back: the form to rate it, or the rating already given. */
export default function TripRating({ booking }) {
  if (!RATEABLE.includes(booking.status)) return null
  const { review } = booking
  // The website and the API are deployed separately: an API that sends no `review` takes none yet.
  if (review === undefined) return null
  if (!review) return <ReviewForm bookingId={booking.id} />
  return (
    <section className="flex flex-col gap-2 rounded-panel border border-separator bg-surface p-4">
      <p className="text-callout text-label-2">{copy.reviews.thanks}</p>
      <Stars rating={review.rating} />
      {review.comment && <p className="text-callout">{review.comment}</p>}
    </section>
  )
}
