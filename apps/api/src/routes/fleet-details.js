import {
  addOdometerSchema,
  addVehiclePhotoSchema,
  createAgreementSchema,
  createTrackerSchema,
  createVehiclePhotoUploadSchema,
  listQuerySchema,
  removeVehiclePhotoSchema,
  updateTrackerSchema,
} from '@carvo/shared'
import { handle } from '../middleware/respond.js'
import { addReading, listReadings } from '../services/odometer.js'
import { createAgreement } from '../services/owners.js'
import { addTracker, updateTracker } from '../services/trackers.js'
import { addPhoto, createPhotoUpload, removePhoto } from '../services/vehicle-photos.js'
import { deleteVehicle, listDeletedVehicles, restoreVehicle } from '../services/vehicles.js'

// A car's photos: ask for an upload link, save the uploaded file, remove one.
function mountVehiclePhotos(router) {
  router.post(
    '/vehicles/:id/photo-uploads',
    handle(async (req) => ({
      data: await createPhotoUpload(
        req.auth.db,
        req.params.id,
        createVehiclePhotoUploadSchema.parse(req.body),
      ),
      status: 201,
    })),
  )
  router.post(
    '/vehicles/:id/photos',
    handle(async (req) => ({
      data: await addPhoto(req.auth.db, req.params.id, addVehiclePhotoSchema.parse(req.body)),
      status: 201,
    })),
  )
  router.delete(
    '/vehicles/:id/photos',
    handle(async (req) => ({
      data: await removePhoto(req.auth.db, req.params.id, removeVehiclePhotoSchema.parse(req.body)),
    })),
  )
}

// A car's mileage: its readings, and one more entered by hand.
function mountOdometer(router) {
  router.get(
    '/vehicles/:id/odometer',
    handle((req) => listReadings(req.auth.db, req.params.id, listQuerySchema.parse(req.query))),
  )
  router.post(
    '/vehicles/:id/odometer',
    handle(async (req) => ({
      data: await addReading(req.auth.db, req.params.id, addOdometerSchema.parse(req.body)),
      status: 201,
    })),
  )
}

// Deleting a car moves it to the trash; it can be restored until the retention period ends. Mounted before the
// operator's `/vehicles/:id` read, so `deleted` is not taken for an id.
function mountVehicleTrash(router) {
  router.get(
    '/vehicles/deleted',
    handle((req) => listDeletedVehicles(req.auth.db, listQuerySchema.parse(req.query))),
  )
  router.delete(
    '/vehicles/:id',
    handle(async (req) => ({ data: await deleteVehicle(req.auth.db, req.params.id) })),
  )
  router.post(
    '/vehicles/:id/restore',
    handle(async (req) => ({ data: await restoreVehicle(req.auth.db, req.params.id) })),
  )
}

/**
 * The parts of a vehicle that hang off it: its trackers, and the agreement that ties it to an owner. The same for the
 * admin and for an operator, and Row Level Security decides whose vehicles each may touch.
 */
export function mountFleetDetails(router) {
  mountVehiclePhotos(router)
  mountOdometer(router)
  mountVehicleTrash(router)
  router.post(
    '/vehicles/:id/trackers',
    handle(async (req) => ({
      data: await addTracker(req.auth.db, req.params.id, createTrackerSchema.parse(req.body)),
      status: 201,
    })),
  )
  router.patch(
    '/trackers/:id',
    handle(async (req) => ({
      data: await updateTracker(req.auth.db, req.params.id, updateTrackerSchema.parse(req.body)),
    })),
  )
  router.post(
    '/vehicle-owners/:id/agreements',
    handle(async (req) => ({
      data: await createAgreement(
        req.auth.db,
        req.params.id,
        createAgreementSchema.parse(req.body),
      ),
      status: 201,
    })),
  )
}
