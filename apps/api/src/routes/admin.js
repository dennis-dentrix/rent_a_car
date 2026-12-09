import { Router } from 'express'
import {
  createOwnerSchema,
  createVehicleSchema,
  inviteStaffSchema,
  listQuerySchema,
  updateStaffSchema,
  updateVehicleSchema,
  decidePictureReportSchema,
} from '@fika/shared'
import { idParam, requireRoles } from '../middleware/auth.js'
import { handle } from '../middleware/respond.js'
import { adminDataRouter } from './admin-data.js'
import { mountFleetDetails } from './fleet-details.js'
import { adminOverviewRouter } from './admin-overview.js'
import { adminOperatorsRouter } from './admin-operators.js'
import { adminPostsRouter } from './posts.js'
import { adminServicesRouter } from './admin-services.js'
import { createOwner, getOwner, listOwners } from '../services/owners.js'
import { decidePictureReport, listPictureReports } from '../services/picture-reports.js'
import { inviteStaff, listStaff, resendInvite, updateStaff } from '../services/staff-accounts.js'
import { assertPlatformCar, createVehicle, updateVehicle } from '../services/vehicles.js'

// Admin only.
export const adminRouter = Router()
adminRouter.use(requireRoles('admin'))
adminRouter.param('id', idParam)
adminRouter.use(adminOverviewRouter)
adminRouter.use(adminDataRouter)
adminRouter.use(adminServicesRouter)
adminRouter.use(adminPostsRouter)
adminRouter.use(adminOperatorsRouter)
// A rental company's car is read here, never changed. Before the car's routes, so no upload link is given for one.
adminRouter.use('/vehicles/:id', async (req, _res, next) => {
  if (req.method !== 'GET') await assertPlatformCar(req.auth.db, req.params.id)
  next()
})
mountFleetDetails(adminRouter)

adminRouter.get(
  '/picture-reports',
  handle(async (req) => ({ data: await listPictureReports(req.auth.db) })),
)

adminRouter.post(
  '/picture-reports/:id/decide',
  handle(async (req) => ({
    data: await decidePictureReport(
      req.auth.db,
      req.params.id,
      decidePictureReportSchema.parse(req.body),
    ),
  })),
)

adminRouter.post(
  '/vehicles',
  handle(async (req) => ({
    data: await createVehicle(req.auth.db, createVehicleSchema.parse(req.body)),
    status: 201,
  })),
)

adminRouter.patch(
  '/vehicles/:id',
  handle(async (req) => ({
    data: await updateVehicle(req.auth.db, req.params.id, updateVehicleSchema.parse(req.body)),
  })),
)

adminRouter.post(
  '/vehicle-owners',
  handle(async (req) => ({
    data: await createOwner(req.auth.db, createOwnerSchema.parse(req.body)),
    status: 201,
  })),
)

adminRouter.get(
  '/vehicle-owners',
  handle((req) => listOwners(req.auth.db, listQuerySchema.parse(req.query))),
)

adminRouter.get(
  '/vehicle-owners/:id',
  handle(async (req) => ({ data: await getOwner(req.auth.db, req.params.id) })),
)

adminRouter.get(
  '/staff',
  handle((req) => listStaff(req.auth, listQuerySchema.parse(req.query))),
)

adminRouter.post(
  '/staff',
  handle(async (req) => ({
    data: await inviteStaff(req.auth, inviteStaffSchema.parse(req.body)),
    status: 201,
  })),
)

adminRouter.post(
  '/staff/:id/invite',
  handle(async (req) => ({ data: await resendInvite(req.auth, req.params.id) })),
)

adminRouter.patch(
  '/staff/:id',
  handle(async (req) => ({
    data: await updateStaff(req.auth, req.params.id, updateStaffSchema.parse(req.body)),
  })),
)
