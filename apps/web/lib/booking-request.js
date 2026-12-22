import { createBookingSchema } from '@fika/shared'
import { copy } from '@/copy/en'
import { problemFor } from '@/lib/problem'

const text = copy.booking.errors
const CONTACTS = ['home_address', 'emergency_name', 'emergency_phone']
const NEEDED = ['date_of_birth', ...CONTACTS, 'pickup_place', 'destination']
const TYPED = ['full_name', 'phone', ...NEEDED]
const TICKED = ['wants_dropoff', 'wants_pickup']
// Stands in for the quote's id while the typed details are checked, before a quote is made.
const NO_QUOTE_YET = '00000000-0000-4000-8000-000000000000'

/** What the renter typed, to put back after a mistake. */
export const typedValues = (formData) => ({
  ...Object.fromEntries(TYPED.map((name) => [name, String(formData.get(name) ?? '').trim()])),
  ...Object.fromEntries(TICKED.map((name) => [name, formData.get(name) === 'on'])),
})

/** The booking the API takes. A car booking needs everything in `NEEDED`. */
export const bookingBody = ({ values, email, quoteId }) => ({
  quote_id: quoteId,
  customer: {
    full_name: values.full_name,
    phone: values.phone,
    email,
    date_of_birth: values.date_of_birth || undefined,
    ...Object.fromEntries(CONTACTS.map((name) => [name, values[name] || undefined])),
  },
  destination: values.destination,
  pickup_place: values.pickup_place || undefined,
  wants_dropoff: values.wants_dropoff || undefined,
  wants_pickup: values.wants_pickup || undefined,
})

/** What is wrong with what was typed, as { field: message }, or null. */
export function bookingErrors(values, email) {
  const parsed = createBookingSchema.safeParse(
    bookingBody({ values, email, quoteId: NO_QUOTE_YET }),
  )
  const wrong = parsed.success ? [] : parsed.error.issues.map((issue) => issue.path.at(-1))
  const missing = NEEDED.filter((name) => !values[name])
  const fields = [...new Set([...wrong, ...missing])]
  return fields.length ? Object.fromEntries(fields.map((name) => [name, text[name]])) : null
}

/**
 * Why this car cannot be booked as chosen, in words, or null when it can. `isPassed` says the pickup time is gone.
 */
export function bookingBlocker(car, { isPassed }) {
  const why = copy.booking.stay
  if (car.is_free === undefined) return why.needDates
  if (isPassed) return why.passed
  if (!car.is_free) return why.taken
  return car.total_kes === undefined ? why.notOffered : null
}

/** The quote for the car and stay the confirm page showed. */
export const quoteBody = (formData) => ({
  vehicle_id: formData.get('car_id'),
  start_at: formData.get('start_at'),
  end_at: formData.get('end_at'),
  ...(formData.get('with_chauffeur') ? { with_chauffeur: true } : {}),
  handover: { type: 'office' },
})

// The API names a field as it appears in what was sent, such as "customer.phone"; the form knows it as "phone".
const boxErrors = (details) =>
  Object.fromEntries(
    Object.entries(details)
      .map(([name, message]) => [name.replace(/^customer\./, ''), message])
      .filter(([name]) => TYPED.includes(name)),
  )

const underFields = (errors) => ({ errors, error: text.checkFields })

/** The plain words for a refusal that is not about any one box: ours for a known case, else the server's own. */
export const refusalText = (result) => text[result.error] ?? problemFor(result)

/**
 * What the confirm page shows for a refusal from the API: `errors` under the boxes they are about, and `error`, the
 * sentence at the top. A reason with no box of its own (a start time already past) is said as the API worded it.
 */
export function refusal(result) {
  const { error: code, details = {} } = result
  if (code === 'UNDER_MINIMUM_AGE') return underFields({ date_of_birth: text.UNDER_MINIMUM_AGE })
  const errors = boxErrors(details)
  if (Object.keys(errors).length) return underFields(errors)
  const [stated] = Object.values(details)
  return { error: typeof stated === 'string' ? stated : refusalText(result) }
}
