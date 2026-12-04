import { money, reason, securityDeposit, stay, when } from './notification-parts.js'

// Emails of the marketplace: requests to book, messages, and what a rental company is told. `isForCompany` sends the
// reader to their console rather than a renter's account.
const answerBy = ({ booking }) =>
  booking.hold_expires_at ? [`Answer by ${when(booking.hold_expires_at)}.`] : []

const forCompany = (subject, body) => ({ isForCompany: true, subject, body })

// An email that says one thing about the booking, followed by its dates.
const aboutStay = (headline, line) => ({
  subject: ({ booking }) => `${headline}: booking ${booking.reference}`,
  body: (ctx) => [line, stay(ctx)],
})
const companyAboutStay = (headline, line) => ({ isForCompany: true, ...aboutStay(headline, line) })

const report = ({ payload }) => `${payload.type ?? 'handover'} inspection report`

// The steps of a hire after it is confirmed, told to whoever did not take them.
const STEP_TEMPLATES = {
  booking_car_prepared: aboutStay(
    'Your car is being prepared',
    'The company is getting your car ready.',
  ),
  booking_en_route: aboutStay('Your car is on the way', 'The company is bringing your car to you.'),
  booking_arrived: aboutStay('Your car has arrived', 'The company is at the delivery place.'),
  booking_active: aboutStay('Your hire has started', 'The company has handed the car over to you.'),
  booking_returned: aboutStay(
    'Car returned',
    'The company has recorded the car as returned. You can now rate your hire.',
  ),
  booking_no_show: aboutStay(
    'Pickup missed',
    'The company recorded that you did not come for the car. Send them a message if that is wrong.',
  ),
  report_to_sign: {
    subject: (ctx) => `Please sign the ${report(ctx)}`,
    body: (ctx) => ['The company has signed it. Read it, then sign it.', stay(ctx)],
  },
  report_changed: {
    subject: (ctx) => `The ${report(ctx)} was changed`,
    body: (ctx) => [
      'The company changed the report. Any signature given before no longer counts. Read it again before you sign.',
      stay(ctx),
    ],
  },
  company_report_to_sign: forCompany(
    (ctx) => `The renter signed the ${report(ctx)}`,
    (ctx) => ['It is waiting for your signature.', stay(ctx)],
  ),
  company_report_sealed: forCompany(
    (ctx) => `The ${report(ctx)} is signed by both`,
    (ctx) => ['The sealed copy is on the booking.', stay(ctx)],
  ),
  company_agreement_signed: companyAboutStay(
    'Agreement signed',
    'The renter has signed the rental agreement.',
  ),
  company_review: companyAboutStay('New rating', 'The renter has rated this hire.'),
}

export const MARKETPLACE_TEMPLATES = {
  ...STEP_TEMPLATES,
  booking_requested: {
    subject: ({ booking }) => `Your request ${booking.reference} is with the company`,
    body: (ctx) => [
      'The rental company will accept or decline your request. Nothing is booked until it accepts.',
      stay(ctx),
    ],
  },
  booking_declined: {
    subject: ({ booking }) => `Your request ${booking.reference} was declined`,
    body: (ctx) => [
      'The rental company could not take this booking.',
      stay(ctx),
      ...reason(ctx),
      'Other cars are free to book.',
    ],
  },
  request_expired: {
    subject: ({ booking }) => `Your request ${booking.reference} was not answered`,
    body: (ctx) => [
      'The rental company did not answer in time, so the request has ended.',
      stay(ctx),
      'Other cars are free to book.',
    ],
  },
  company_request: forCompany(
    ({ booking }) => `New booking request ${booking.reference}`,
    (ctx) => [
      'A renter is asking to book your car.',
      stay(ctx),
      `Total: ${money(ctx.booking.total_kes)}.`,
      ...answerBy(ctx),
    ],
  ),
  company_booked: forCompany(
    ({ booking }) => `New booking ${booking.reference}`,
    (ctx) => [
      'A renter has booked your car.',
      stay(ctx),
      `Total: ${money(ctx.booking.total_kes)}, paid to you at pickup.`,
      ...securityDeposit(ctx),
      'Check the renter’s ID and licence before the handover.',
    ],
  ),
  company_cancelled: forCompany(
    ({ booking }) => `Booking ${booking.reference} was cancelled`,
    (ctx) => ['The renter cancelled this booking.', stay(ctx), ...reason(ctx)],
  ),
  company_dates_changed: forCompany(
    ({ booking }) => `Dates changed for booking ${booking.reference}`,
    (ctx) => ['The dates of this booking have changed.', stay(ctx)],
  ),
  company_request_expired: forCompany(
    ({ booking }) => `Request ${booking.reference} expired unanswered`,
    (ctx) => ['This request was not answered in time, so it has ended.', stay(ctx)],
  ),
  message_received: {
    subject: ({ payload }) => `New message about the ${payload.car}`,
    body: ({ payload }) => [`${payload.from} sent you a message. Open it to read and reply.`],
  },
}
