import { createHash } from 'node:crypto'
import { formatFullDate, formatMoney, formatTime } from '@fika/shared'

// The wording of the rental agreement. Numbers that are business rules (grace period, cancellation window,
// minimum age) come from the settings table through `facts.rules`, so the agreement never disagrees with the
// system. Change the wording here and raise AGREEMENT_VERSION, so every signature records which wording was signed.
// The wording is a draft until the company's lawyer has reviewed it.
export const AGREEMENT_VERSION = '2026-12-draft-4'

const kes = (amount) => formatMoney(amount, 'KES')
export const when = (at) => `${formatFullDate(at)} at ${formatTime(at)}`

const takesDeposit = ({ booking }) => booking?.deposit_kes > 0

const chargeText = ({ booking }) =>
  takesDeposit({ booking })
    ? `A refundable deposit of ${kes(booking.deposit_kes)} is paid to confirm the booking and is part of the total, and the balance of ${kes(booking.balance_kes)} is paid as agreed with the Company.`
    : 'It is paid as agreed with the Company.'

const paymentText = ({ booking }) => {
  if (!booking) {
    return 'The total hire charge for each booking is shown with its details. It is paid as agreed with the Company.'
  }
  const parts = [`The total hire charge is ${kes(booking.total_kes)}. ${chargeText({ booking })}`]
  if (booking.security_deposit_kes > 0) {
    parts.push(
      `A refundable security deposit of ${kes(booking.security_deposit_kes)}, not part of the total, is paid to the Company at pickup. It is returned after the vehicle is checked on return, less any amount the Renter owes under this agreement.`,
    )
  }
  return parts.join(' ')
}

const FUEL_TERMS = {
  same_level: 'with the fuel level recorded at handover',
  full_to_full: 'with a full tank, as it was handed over',
  prepaid: 'with any fuel level, the fuel having been paid for in advance',
}

const ABROAD_TERMS = {
  not_allowed: 'It must not be taken out of Kenya.',
  with_permission: "It must not be taken out of Kenya without the Company's written agreement.",
  allowed: 'The Company allows it to be taken out of Kenya.',
}

const fuelText = ({ booking }) => FUEL_TERMS[booking?.terms?.fuel_policy] ?? FUEL_TERMS.same_level

const abroadText = ({ booking }) =>
  ABROAD_TERMS[booking?.terms?.cross_border] ?? ABROAD_TERMS.with_permission

const distanceText = (limit) =>
  limit ? [`The vehicle may be driven up to ${limit} km a day.`] : []

// With no booking filled in, which is what a company signs, the rules are only announced.
const companyRules = ({ booking }) => {
  if (!booking) {
    return "The Company's rules for the vehicle, shown to the Renter before booking, form part of each agreement: its distance limit, fuel, travel outside Kenya and any other rules."
  }
  const { daily_km_limit: limit, rules = [] } = booking.terms ?? {}
  const lines = [...distanceText(limit), ...rules]
  return lines.length
    ? lines.map((line) => (/[.!?]$/.test(line) ? line : `${line}.`)).join(' ')
    : 'The Company has set no further rules for this vehicle.'
}

const CLAUSES = [
  [
    'The agreement',
    ({ lessor }) =>
      `This agreement is between ${lessor} (the Company) and the Renter named above, for the hire of the vehicle described above. By signing, the Renter confirms that the details above are correct and accepts these terms.`,
  ],
  [
    'Hire period and return',
    ({ rules }) =>
      `The vehicle is hired for the period above. It must be returned at the agreed place by the end time. A return up to ${rules.grace_minutes} minutes late is allowed; after that, the Company may charge an extra day at the daily rate.`,
  ],
  [
    'The driver',
    ({ rules, booking }) =>
      `The Renter must be at least ${booking?.terms?.min_age ?? rules.minimum_age} years old and hold a valid driving licence and identity document, which the Company has checked. Only the Renter, and any other driver the Company has approved in writing, may drive the vehicle.`,
  ],
  ['Payment', paymentText],
  [
    'Cancelling and changing the booking',
    ({ rules }) =>
      `If the Renter cancels more than ${rules.cancellation_window_hours} hours before the start of the hire, the refundable deposit is returned in full. Within ${rules.cancellation_window_hours} hours of the start, it is not returned. The Renter may change the dates once, up to ${rules.cancellation_window_hours} hours before the start, and the price is worked out again for the new dates. A change of dates cancels this signature, and the Renter signs again.`,
    // These terms are about the deposit. Without one they wait for the owner's wording.
    takesDeposit,
  ],
  [
    'Use of the vehicle',
    (facts) =>
      `The vehicle must be driven lawfully and with care. It must not be used for racing, towing, carrying passengers or goods for payment, driving under the influence of alcohol or drugs, or driving off a made road unless the Company agrees. It must not be sub-let. ${abroadText(facts)} Smoking in the vehicle is not allowed.`,
  ],
  ["The Company's rules", companyRules],
  [
    'Condition and fuel',
    (facts) =>
      `The Company and the Renter record the condition, fuel level and mileage of the vehicle when it is handed over and when it is returned. The Renter returns it in the same condition, apart from fair wear, ${fuelText(facts)}.`,
  ],
  [
    'Accidents, damage and insurance',
    () =>
      'The vehicle is insured as explained to the Renter at handover. The Renter reports any accident, theft or damage to the Company and to the police straight away. The Renter is responsible for the insurance excess and for any loss or damage the insurance does not cover, including damage caused by breaking this agreement.',
  ],
  [
    'Fines and charges',
    () =>
      'The Renter pays all traffic fines, tolls, parking charges and similar costs that arise during the hire.',
  ],
  [
    'Tracking and personal data',
    () =>
      "Vehicles may carry a GPS tracker. The Company uses location data only to keep the vehicle safe, recover it if needed, and manage the fleet. The Company keeps the Renter's personal data as set out in its privacy notice and in line with the Data Protection Act, 2019 of Kenya. The Company may keep a copy of the Renter's identity document and driving licence with this agreement as a record of the hire, and uses it for no other purpose.",
  ],
  [
    'Signing electronically',
    () =>
      'The Renter agrees that ticking the box and typing their name here, with a drawn signature if they add one, is their signature and has the same effect as signing on paper. The Company keeps a record of when and from where the agreement was signed.',
  ],
  [
    'Governing law',
    () =>
      'This agreement is governed by the laws of Kenya, and the courts of Kenya decide any dispute.',
  ],
]

const clausesFor = (facts) =>
  CLAUSES.filter(([, , applies]) => !applies || applies(facts)).map(([title, text], index) => ({
    number: index + 1,
    title,
    text: text(facts),
  }))

/** The wording with no booking filled in, which a rental company reads and signs. `facts` is `{ lessor, rules }`. */
export const standardWording = (facts) => ({
  version: AGREEMENT_VERSION,
  clauses: clausesFor(facts),
})

/**
 * What the customer is shown and signs: the clauses with the booking's numbers filled in, a fingerprint of all of it,
 * and a snapshot of the facts, which is saved with the signature as the record of what was agreed. The company's
 * standing signature travels beside them: it is not part of what the fingerprint covers.
 */
export function buildTerms({ companySignature = null, ...facts }) {
  const clauses = clausesFor(facts)
  const sha256 = createHash('sha256')
    .update(JSON.stringify({ version: AGREEMENT_VERSION, facts, clauses }))
    .digest('hex')
  return { version: AGREEMENT_VERSION, clauses, sha256, facts, companySignature }
}
