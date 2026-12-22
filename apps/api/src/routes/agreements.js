import { Router } from 'express'
import { signAgreementSchema } from '@fika/shared'
import { handle } from '../middleware/respond.js'
import { getAgreement, getAgreementPdf, signAgreement } from '../services/agreements.js'

// The rental agreement of a booking. Mounted under /bookings/:id for customers and /staff/bookings/:id for staff;
// the parent router has already checked sign-in and the role. Only the customer signs.

// An agreement is private and is never kept by anything between the API and its reader.
export function sendAgreement(res, { bytes, contentType = 'application/pdf' }) {
  res
    .type(contentType)
    .set('Content-Disposition', 'inline; filename="rental-agreement.pdf"')
    .set('Cache-Control', 'private, no-store')
    .send(Buffer.from(bytes))
}

/** Read the agreement and get the PDF. Staff (`evidence: true`) also see who signed it and from where. */
export function createAgreementReadRouter({ evidence }) {
  const router = Router({ mergeParams: true })
  router.get(
    '/agreement',
    handle(async (req) => ({ data: await getAgreement(req.auth, req.params.id, { evidence }) })),
  )
  router.get('/agreement/pdf', async (req, res) => {
    sendAgreement(res, await getAgreementPdf(req.auth, req.params.id))
  })
  return router
}

export const agreementSignRouter = Router({ mergeParams: true })

agreementSignRouter.post(
  '/agreement/sign',
  handle(async (req) => ({
    data: await signAgreement(req.auth, req.params.id, {
      input: signAgreementSchema.parse(req.body),
      ip: req.ip,
      userAgent: req.get('user-agent'),
    }),
    status: 201,
  })),
)
