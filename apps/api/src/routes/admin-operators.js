import { Router } from 'express'
import { operatorsQuerySchema, reviewOperatorSchema } from '@fika/shared'
import { idParam } from '../middleware/auth.js'
import { handle } from '../middleware/respond.js'
import { countCompanies, getCompanyRecord, listCompanies } from '../services/admin-companies.js'
import { reviewOperator } from '../services/operators.js'

// Admin only (the parent router checks the role): every rental company, and the review of those that apply.
export const adminOperatorsRouter = Router()
adminOperatorsRouter.param('id', idParam)

adminOperatorsRouter.get(
  '/operators',
  handle((req) => listCompanies(req.auth.db, operatorsQuerySchema.parse(req.query))),
)

// Before `/:id`, which would otherwise read "summary" as a company's id.
adminOperatorsRouter.get(
  '/operators/summary',
  handle(async (req) => ({ data: await countCompanies(req.auth.db) })),
)

adminOperatorsRouter.get(
  '/operators/:id',
  handle(async (req) => ({ data: await getCompanyRecord(req.auth.db, req.params.id) })),
)

adminOperatorsRouter.post(
  '/operators/:id/review',
  handle(async (req) => ({
    data: await reviewOperator(req.auth.db, req.params.id, reviewOperatorSchema.parse(req.body)),
  })),
)
