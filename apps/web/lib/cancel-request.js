import { cancelBookingSchema } from '@carvo/shared'
import { copy } from '@/copy/en'

const text = copy.cancellation

/** The cancel form as { body } to send, or { error, values } saying what to fix. `isLate` needs the tick. */
export function cancelRequest(formData) {
  const note = String(formData.get('note') ?? '').trim()
  const code = String(formData.get('reason_code') ?? '')
  const isLate = formData.get('is_late') === 'true'
  const isAcknowledged = formData.get('acknowledged') === 'on'
  const values = { reason_code: code, note }
  if (!code) return { error: text.chooseReason, values }
  if (code === 'other' && !note) return { error: text.sayWhy, values }
  if (isLate && !isAcknowledged) return { error: text.tickLate, values }
  const body = {
    reason_code: code,
    ...(note ? { note } : {}),
    ...(isLate ? { acknowledged_no_refund: true } : {}),
  }
  return cancelBookingSchema.safeParse(body).success ? { body } : { error: text.sayWhy, values }
}
