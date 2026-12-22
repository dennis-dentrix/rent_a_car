import { listPage } from '../lib/pagination.js'
import { unwrap } from '../lib/supabase.js'
import { updateOne } from './records.js'

// Ratings of cars. The database lets only the renter of an ended hire write one, once.

export async function leaveReview({ db }, bookingId, { rating, comment }) {
  const review = unwrap(
    await db.rpc('leave_review', {
      p_booking_id: bookingId,
      p_rating: rating,
      p_comment: comment ?? null,
    }),
  )
  return { rating: review.rating, comment: review.comment, created_at: review.created_at }
}

export const listCarReviews = (db, vehicleId, { limit, cursor }) =>
  listPage(
    db
      .from('public_car_reviews')
      .select('id, rating, comment, created_at')
      .eq('vehicle_id', vehicleId),
    { limit, cursor },
  )

export const moderateReview = (db, id, input) =>
  updateOne(db, {
    table: 'car_reviews',
    columns: 'id, rating, comment, is_hidden',
    id,
    values: input,
  })
