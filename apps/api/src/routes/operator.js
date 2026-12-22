import { Router } from 'express'
import {
  createLogoUploadSchema,
  milestoneSchema,
  placeIdSchema,
  setOperatorServicesSchema,
  setLogoSchema,
  setPlaceServedSchema,
  updateCompanySchema,
  companySignatureSchema,
} from '@fika/shared'
import { findPlacePoint } from '../lib/places.js'
import { idParam, requireRoles } from '../middleware/auth.js'
import { handle } from '../middleware/respond.js'
import {
  getJourney,
  markNoShow,
  recordMilestone,
  companyOutcomes,
} from '../services/booking-journey.js'
import { createLogoUpload, removeLogo, setLogo } from '../services/company-logo.js'
import { getCompanySignature, signCompanyAgreement } from '../services/company-signature.js'
import { OPERATOR_RESOURCES } from '../services/operator-data.js'
import {
  getCompany,
  getOperatorOverview,
  listAirports,
  setAirportServed,
  updateCompany,
} from '../services/operator-console.js'
import { getOperatorServices, setOperatorServices } from '../services/services.js'
import { mountFleetDetails } from './fleet-details.js'
import { mountCompanyInspections } from './inspection-signing.js'
import { mountHireActions } from './operator-bookings.js'
import { mountCalendar } from './operator-calendar.js'
import { mountCompanyTeam } from './company-team.js'
import { mountResources } from './resource-routes.js'

// A rental company's own area. Each call acts as the signed-in person, so Row Level Security shows and allows only
// that company's records; the router adds who they are and checks the shape of what was sent.
export const operatorRouter = Router()
operatorRouter.use(requireRoles('operator'))
operatorRouter.param('id', idParam)

const data = (handler) => handle(async (req) => ({ data: await handler(req) }))

// Where a suggested place is, so a company can pin itself by name. Signed-in companies only: each call is paid for.
operatorRouter.get(
  '/map-places/:placeId',
  handle(async (req) => ({
    data: await findPlacePoint(placeIdSchema.parse(req.params.placeId)),
  })),
)

operatorRouter.get(
  '/overview',
  data((req) => getOperatorOverview(req.auth, req.auth.operatorId)),
)
operatorRouter.get(
  '/booking-outcomes',
  data((req) => companyOutcomes(req.auth)),
)
operatorRouter.get(
  '/company',
  data((req) => getCompany(req.auth, req.auth.operatorId)),
)
// The company's signature of the agreement wording, given once.
operatorRouter.get(
  '/company/signature',
  data((req) => getCompanySignature(req.auth)),
)
operatorRouter.post(
  '/company/signature',
  handle(async (req) => ({
    data: await signCompanyAgreement(req.auth, {
      ...companySignatureSchema.parse(req.body),
      ip: req.ip,
      userAgent: req.get('user-agent'),
    }),
    status: 201,
  })),
)
operatorRouter.patch(
  '/company',
  data((req) => updateCompany(req.auth, req.auth.operatorId, updateCompanySchema.parse(req.body))),
)

// The logo: ask for an upload link, send the file to it, then save it as the logo.
operatorRouter.post(
  '/company/logo-upload',
  handle(async (req) => ({
    data: await createLogoUpload(req.auth.operatorId, createLogoUploadSchema.parse(req.body)),
    status: 201,
  })),
)
operatorRouter.put(
  '/company/logo',
  data((req) => setLogo(req.auth, req.auth.operatorId, setLogoSchema.parse(req.body))),
)
operatorRouter.delete(
  '/company/logo',
  data((req) => removeLogo(req.auth, req.auth.operatorId)),
)

operatorRouter.get(
  '/services',
  data((req) => getOperatorServices(req.auth.db, req.auth.operatorId)),
)
operatorRouter.put(
  '/services',
  data((req) =>
    setOperatorServices(
      req.auth.db,
      req.auth.operatorId,
      setOperatorServicesSchema.parse(req.body).services,
    ),
  ),
)

operatorRouter.get(
  '/airports',
  data((req) => listAirports(req.auth, req.auth.operatorId)),
)
operatorRouter.put(
  '/airports/:id',
  data((req) =>
    setAirportServed(req.auth, {
      operatorId: req.auth.operatorId,
      locationId: req.params.id,
      isServed: setPlaceServedSchema.parse(req.body).is_served,
    }),
  ),
)

operatorRouter.get(
  '/bookings/:id/journey',
  data((req) => getJourney(req.auth, req.params.id)),
)
operatorRouter.post(
  '/bookings/:id/milestones',
  data((req) => recordMilestone(req.auth, req.params.id, milestoneSchema.parse(req.body).step)),
)
operatorRouter.post(
  '/bookings/:id/no-show',
  data((req) => markNoShow(req.auth, req.params.id)),
)

mountHireActions(operatorRouter)
mountCalendar(operatorRouter)
mountFleetDetails(operatorRouter)
mountCompanyInspections(operatorRouter)
mountCompanyTeam(operatorRouter)
mountResources(operatorRouter, OPERATOR_RESOURCES)
