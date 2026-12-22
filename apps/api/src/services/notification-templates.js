import { brand } from '@fika/shared'
import { button, emailPage, escapeHtml, paragraph, smallPrint } from './email-layout.js'
import { MARKETPLACE_TEMPLATES } from './notification-marketplace.js'
import { money, securityDeposit, stay, when } from './notification-parts.js'

// The wording of every email. One entry per kind: a subject and the paragraphs of the body. The context holds
// the notification's saved details and the booking as it is now, so a cancellation shows the refund as recorded.

const contact = brand.supportPhone
  ? `Questions? Call us on ${brand.supportPhone}.`
  : 'Questions? Send us a message in the app.'

const depositLine = ({ booking }) =>
  booking.deposit_kes > 0 ? [`Refundable deposit: ${money(booking.deposit_kes)}.`] : []

const refundLine = ({ booking }) =>
  booking.refund_due_kes > 0
    ? [
        `Your refundable deposit of ${money(booking.refund_due_kes)} is due back to you. We will confirm once it is sent.`,
      ]
    : []

const enquiryDetails = ({ payload }) => [
  `Name: ${payload.name ?? 'not given'}`,
  `Phone: ${payload.phone ?? 'not given'}`,
  `Email: ${payload.email ?? 'not given'}`,
  `Dates: ${payload.start_at ? `${when(payload.start_at)} to ${when(payload.end_at)}` : 'not given'}`,
  `Message: ${payload.message ?? 'none'}`,
]

export const TEMPLATES = {
  ...MARKETPLACE_TEMPLATES,
  booking_received: {
    subject: ({ booking }) => `We have your booking ${booking.reference}`,
    body: (ctx) => [
      'Thank you for booking with us. Your vehicle is held while we complete your booking.',
      stay(ctx),
      `Total: ${money(ctx.booking.total_kes)}.`,
      ...depositLine(ctx),
    ],
  },
  booking_confirmed: {
    subject: ({ booking }) => `Booking ${booking.reference} is confirmed`,
    body: (ctx) => [
      'Your booking is confirmed.',
      stay(ctx),
      ...securityDeposit(ctx),
      'Next, please upload your ID and driving licence, and read and sign your rental agreement in your account. We cannot have your vehicle ready until these are done.',
    ],
  },
  booking_ready: {
    subject: ({ booking }) => `Your vehicle for ${booking.reference} is ready`,
    body: (ctx) => ['Your vehicle is ready for you.', stay(ctx)],
  },
  booking_cancelled: {
    subject: ({ booking }) => `Booking ${booking.reference} is cancelled`,
    body: (ctx) => ['Your booking has been cancelled.', stay(ctx), ...refundLine(ctx)],
  },
  booking_expired: {
    subject: ({ booking }) => `Booking ${booking.reference} was not completed`,
    body: (ctx) => [
      'Your booking was not completed in time, so the vehicle has been released.',
      stay(ctx),
      'You are welcome to book again.',
    ],
  },
  dates_changed: {
    subject: ({ booking }) => `Dates changed for booking ${booking.reference}`,
    body: (ctx) => [
      'The dates of your booking have been changed.',
      stay(ctx),
      `New total: ${money(ctx.booking.total_kes)}.`,
      ...securityDeposit(ctx),
      'If you had already signed your rental agreement, please sign it again for the new dates.',
    ],
  },
  agreement_signed: {
    subject: ({ booking }) => `Your rental agreement for ${booking.reference} is signed`,
    body: (ctx) => [
      'Thank you for signing your rental agreement. A copy is in your account.',
      stay(ctx),
    ],
  },
  document_rejected: {
    subject: () => 'We could not accept your document',
    body: ({ payload }) => [
      `We could not accept your ${String(payload.document_type).replace('_', ' ')}.`,
      `Reason: ${payload.reason ?? 'not given'}.`,
      'Please upload a clear copy from your account.',
    ],
  },
  // Sent at once and never saved: the code lets its holder sign a report.
  inspection_code: {
    subject: () => 'Your code to sign the inspection report',
    body: ({ payload }) => [
      `Your code is ${payload.code}. It works for ${payload.minutes} minutes.`,
      'Read the report first. Give the code only to the person handing you the car.',
    ],
  },
  inspection_report: {
    subject: ({ booking }) => `Your inspection report for booking ${booking.reference}`,
    body: (ctx) => [
      `Both sides have signed the ${ctx.payload.type} inspection report. Your copy is attached, and it is also in your account.`,
      stay(ctx),
    ],
  },
  enquiry_received: {
    subject: () => 'We received your enquiry',
    body: () => [
      'Thank you for your enquiry. Our team will reply shortly with availability and a price.',
    ],
  },
  enquiry_reply: {
    subject: () => 'Reply to your enquiry',
    body: ({ payload }) => [
      ...String(payload.reply ?? '').split(/\n+/),
      ...(payload.question ? [`You asked: ${payload.question}`] : []),
    ],
  },
  picture_reported: {
    subject: () => 'A picture was reported',
    body: ({ payload }) => [
      `A visitor reported a picture as ${String(payload.reason).replace('_', ' ')}.`,
      'Remove it or keep it under Reported pictures in the admin area.',
    ],
  },
  picture_removed: {
    subject: () => 'We removed one of your pictures',
    body: ({ payload }) => [
      `We removed ${payload.what} after it was reported as ${String(payload.reason).replace('_', ' ')}.`,
      'You can add a different picture.',
    ],
  },
  enquiry_alert: {
    subject: () => 'New enquiry from the website',
    body: (ctx) => enquiryDetails(ctx),
  },
}

// The most particular page the notice is about.
function pageFor({ bookingId, payload }) {
  if (payload.conversation_id) return `/messages/${payload.conversation_id}`
  if (payload.inspection_id) return `/inspections/${payload.inspection_id}`
  return bookingId && `/bookings/${bookingId}`
}

// Where the reader can act: their booking, report, or conversation. Null when the site's address is not set.
function pageLink(template, context) {
  const site = process.env.APP_URL
  const isForCompany = template.isForCompany || context.payload.to_company
  const area = isForCompany ? '/console' : '/account'
  const page = pageFor(context)
  return site && page ? `${site}${area}${page}` : null
}

function htmlOf({ subject, body, href }) {
  const blocks = [
    ...body.map((line) => paragraph(escapeHtml(line))),
    href ? button(href, 'Open it') : '',
    smallPrint(escapeHtml(contact)),
  ]
  return emailPage({ site: process.env.APP_URL, heading: escapeHtml(subject), blocks })
}

/** The email for a notification: subject, plain text, and the branded HTML. Null for an unknown kind. */
export function renderEmail(kind, context) {
  const template = TEMPLATES[kind]
  if (!template) return null
  const subject = template.subject(context)
  const body = template.body(context)
  const href = pageLink(template, context)
  const paragraphs = [...body, ...(href ? [`Open it: ${href}`] : []), contact, brand.name]
  return { subject, text: paragraphs.join('\n\n'), html: htmlOf({ subject, body, href }) }
}
