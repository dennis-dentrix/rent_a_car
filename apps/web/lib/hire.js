import { CUSTOMER_DOCUMENT_TYPES, HANDOVER_TYPES } from '@fika/shared'
import { copy } from '../copy/en.js'

// A renter's request is accepted at once; declining asks first, because it cannot be undone.
const { request } = copy.hire
export const REQUEST_ANSWERS = [
  { value: 'accept', label: request.accept, variant: 'primary' },
  {
    value: 'decline',
    label: request.decline,
    variant: 'destructive',
    confirm: request.confirmDecline,
  },
]

// The company's one next move from each status. A car booked online is confirmed already; one waiting for payment is
// confirmed by the company.
const NEXT = {
  pending_payment: 'confirmed',
  confirmed: 'ready',
  ready: 'active',
  active: 'returned',
  returned: 'closed',
}
const CANCELLABLE = ['confirmed', 'ready']

export const nextStep = (status) => NEXT[status] ?? null
export const canCancel = (status) => CANCELLABLE.includes(status)
/** The renter's files are open to the company only while the hire is ahead or under way. */
export const showsDocuments = (status) => ['confirmed', 'ready', 'active'].includes(status)

/** Dates can move only before the car leaves. How often, and how late, the server decides. */
export const canChangeDates = (status) => ['pending_payment', 'confirmed', 'ready'].includes(status)

/** The ID and the licence are accepted, and no file is waiting for an answer or stands refused. */
export const areDocumentsAccepted = (documents) =>
  documents.every((file) => ['verified', 'replaced'].includes(file.status)) &&
  CUSTOMER_DOCUMENT_TYPES.every((type) =>
    documents.some((file) => file.type === type && file.status === 'verified'),
  )

/** The pickup and the return report are both recorded, and both sides have signed each. */
export const areReportsComplete = (reports) =>
  HANDOVER_TYPES.every((type) =>
    reports.some((report) => report.type === type && report.signed_by.length === 2),
  )

/** What has been received, and what is still owed, from a booking's payments. */
export function paymentTotals({ total_kes: total, payments }) {
  const paid = payments
    .filter((payment) => payment.status === 'succeeded')
    .reduce((sum, payment) => sum + payment.amount_kes, 0)
  return { paid, owed: Math.max(0, total - paid) }
}
