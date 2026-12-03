'use server'

import { bookingResponseSchema, createReviewSchema, quoteResponseSchema } from '@carvo/shared'
import { revalidatePath } from 'next/cache'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { copy } from '@/copy/en'
import { apiSend } from '@/lib/api'
import { readTokens } from '@/lib/auth/cookies'
import { cancelRequest } from '@/lib/cancel-request'
import { getCurrentUser } from '@/lib/auth/session'
import {
  bookingBody,
  bookingErrors,
  quoteBody,
  refusal,
  refusalText,
  typedValues,
} from '@/lib/booking-request'
import { problemFor } from '@/lib/problem'

// The price is worked out again by the server. If it differs from the one shown, nothing is booked.
async function freshQuote(formData) {
  const result = await apiSend('POST', '/quotes', {
    body: quoteBody(formData),
    schema: quoteResponseSchema,
  })
  if (result.error) return { refused: refusal(result) }
  if (result.data.total_kes === Number(formData.get('total'))) return { quoteId: result.data.id }
  revalidatePath(`/book/${formData.get('car_id')}`)
  return { refused: { error: refusalText({ error: 'priceChanged' }) } }
}

/** Books the car and answers with the booking, or with what to fix. */
export async function bookCarAction(_state, formData) {
  const user = await getCurrentUser()
  if (!user) redirect('/auth')
  const values = typedValues(formData)
  const { email } = user.profile
  const errors = bookingErrors(values, email)
  if (errors) return { errors, error: errors.email ?? copy.booking.errors.checkFields, values }
  const quote = await freshQuote(formData)
  if (quote.refused) return { ...quote.refused, values }
  const token = readTokens(await cookies()).accessToken
  const body = bookingBody({ values, email, quoteId: quote.quoteId })
  const result = await apiSend('POST', '/bookings', {
    token,
    body,
    schema: bookingResponseSchema,
  })
  if (result.error) return { ...refusal(result), values }
  const { id, class_id, total_kes, handover_type } = result.data
  return { status: 'saved', booking: { booking_id: id, class_id, total_kes, handover_type } }
}

/** Tells the server the renter has seen this booking, so its news is cleared. */
export async function markBookingSeenAction(id) {
  const token = readTokens(await cookies()).accessToken
  await apiSend('POST', `/bookings/${encodeURIComponent(id)}/seen`, { token })
}

/** Saves the renter's rating of a hire that has ended. */
export async function reviewAction(_state, formData) {
  const id = String(formData.get('booking_id') ?? '')
  const comment = String(formData.get('comment') ?? '').trim()
  const rating = Number(formData.get('rating'))
  const values = { comment }
  const input = createReviewSchema.safeParse({ rating, ...(comment ? { comment } : {}) })
  if (!input.success) return { error: copy.reviews.needRating, values }
  const token = readTokens(await cookies()).accessToken
  const path = `/bookings/${encodeURIComponent(id)}/review`
  const result = await apiSend('POST', path, { token, body: input.data })
  if (result.error) return { error: problemFor(result), values }
  revalidatePath(`/account/bookings/${id}`)
  return { status: 'saved' }
}

/** Cancels the renter's booking with their reason. The page is drawn again with what happened. */
export async function cancelBookingAction(_state, formData) {
  const request = cancelRequest(formData)
  if (request.error) return request
  const id = String(formData.get('booking_id') ?? '')
  const token = readTokens(await cookies()).accessToken
  const path = `/bookings/${encodeURIComponent(id)}/cancel`
  const result = await apiSend('POST', path, { token, body: request.body })
  if (result.error) {
    return { error: problemFor(result), values: request.body }
  }
  revalidatePath(`/account/bookings/${id}`)
  return { status: 'saved' }
}
