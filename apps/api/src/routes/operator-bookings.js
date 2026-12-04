import {
  answerRequestSchema,
  applyDatesSchema,
  changeDatesSchema,
  documentAccessQuerySchema,
  recordPaymentSchema,
  reviewDocumentSchema,
  staffBookingsQuerySchema,
  updateBookingStatusSchema,
} from '@fika/shared'
import { idParam } from '../middleware/auth.js'
import { handle } from '../middleware/respond.js'
import { getCompanyAgreement, getCompanyAgreementPdf } from '../services/agreement-pack.js'
import { applyCompanyDates, priceCompanyDates } from '../services/booking-changes.js'
import {
  answerRequest,
  getCompanyBooking,
  listCompanyBookings,
  listRenterDocuments,
  moveBooking,
  openRenterDocument,
  recordPayment,
  reviewRenterDocument,
} from '../services/operator-bookings.js'
import { sendAgreement } from './agreements.js'

const data = (handler) => handle(async (req) => ({ data: await handler(req) }))
const ids = ({ params }) => ({ bookingId: params.id, documentId: params.documentId })

// The company's copy of the signed agreement.
function mountAgreement(router) {
  router.get(
    '/bookings/:id/agreement',
    data((req) => getCompanyAgreement(req.auth, req.params.id)),
  )
  router.get('/bookings/:id/agreement/pdf', async (req, res) => {
    sendAgreement(res, { bytes: await getCompanyAgreementPdf(req.auth, req.params.id) })
  })
}

// New dates the renter asked for by message: priced first, then applied.
function mountDateChange(router) {
  router.post(
    '/bookings/:id/date-quote',
    data((req) => priceCompanyDates(req.auth, req.params.id, changeDatesSchema.parse(req.body))),
  )
  router.post(
    '/bookings/:id/dates',
    data((req) => applyCompanyDates(req.auth, req.params.id, applyDatesSchema.parse(req.body))),
  )
}

/** Running a hire, on the company's router (which has already checked the role). */
export function mountHireActions(router) {
  mountAgreement(router)
  mountDateChange(router)
  router.get(
    '/bookings',
    handle((req) => listCompanyBookings(req.auth, staffBookingsQuerySchema.parse(req.query))),
  )
  router.get(
    '/bookings/:id',
    data((req) => getCompanyBooking(req.auth, req.params.id)),
  )
  router.post(
    '/bookings/:id/answer',
    data((req) => answerRequest(req.auth, req.params.id, answerRequestSchema.parse(req.body))),
  )
  router.patch(
    '/bookings/:id/status',
    data((req) => moveBooking(req.auth, req.params.id, updateBookingStatusSchema.parse(req.body))),
  )
  router.post(
    '/bookings/:id/payments',
    handle(async (req) => ({
      data: await recordPayment(req.auth, req.params.id, recordPaymentSchema.parse(req.body)),
      status: 201,
    })),
  )
  mountRenterDocuments(router)
}

// The renter's ID and licence: listed, opened with a reason, and accepted or refused.
function mountRenterDocuments(router) {
  router.param('documentId', idParam)
  router.get(
    '/bookings/:id/documents',
    data((req) => listRenterDocuments(req.auth, req.params.id)),
  )
  router.get(
    '/bookings/:id/documents/:documentId/url',
    data((req) =>
      openRenterDocument(req.auth, { ...ids(req), ...documentAccessQuerySchema.parse(req.query) }),
    ),
  )
  router.patch(
    '/bookings/:id/documents/:documentId',
    data((req) => reviewRenterDocument(req.auth, ids(req), reviewDocumentSchema.parse(req.body))),
  )
}
