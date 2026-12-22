import { Router } from 'express'
import {
  availabilityQuerySchema,
  classesQuerySchema,
  createEnquirySchema,
  listQuerySchema,
  placeQuerySchema,
  quoteBodySchema,
  reportPictureSchema,
  reportFingerprintSchema,
  vehicleFacetsQuerySchema,
  vehicleQuerySchema,
  vehiclesQuerySchema,
} from '@fika/shared'
import { idParam } from '../middleware/auth.js'
import { publicCache } from '../middleware/cache.js'
import { handle } from '../middleware/respond.js'
import { createAnonClient } from '../lib/supabase.js'
import { autocompletePlaces } from '../lib/places.js'
import {
  availableCount,
  getClass,
  listClasses,
  listDisplayRates,
  listLocations,
} from '../services/catalogue.js'
import { createPublicEnquiry } from '../services/enquiries.js'
import { reportPicture } from '../services/picture-reports.js'
import { getPublicCompany, listPublicCompanies } from '../services/public-companies.js'
import { getPublicVehicle, listPublicVehicles } from '../services/public-vehicles.js'
import { verifySealedReport } from '../services/inspection-lists.js'
import { createQuote } from '../services/quotes.js'
import { listCarReviews } from '../services/reviews.js'
import { listServices } from '../services/services.js'
import { listCarFacets } from '../services/vehicle-search.js'

// Public routes: no sign-in needed.
export const catalogueRouter = Router()
catalogueRouter.param('id', idParam)

// Cached at the edge: data that rarely changes. A list with dates carries live availability, so it is never cached.
const hasDates = (req) => Boolean(req.query.from || req.query.to)

// Anyone may report a picture. Nothing is removed until an admin decides.
catalogueRouter.post(
  '/picture-reports',
  handle(async (req) => ({
    data: await reportPicture(createAnonClient(), reportPictureSchema.parse(req.body)),
    status: 201,
  })),
)

// Real cars of approved companies. It carries a price, so it is never cached.
catalogueRouter.get(
  '/vehicles',
  handle((req) => listPublicVehicles(createAnonClient(), vehiclesQuerySchema.parse(req.query))),
)

// A company's page shows its cars with their prices, so these are never cached either.
catalogueRouter.get(
  '/companies',
  handle((req) => listPublicCompanies(createAnonClient(), listQuerySchema.parse(req.query))),
)

catalogueRouter.get(
  '/companies/:slug',
  handle(async (req) => ({ data: await getPublicCompany(createAnonClient(), req.params.slug) })),
)

catalogueRouter.get(
  '/vehicles/facets',
  handle(async (req) => ({
    data: await listCarFacets(createAnonClient(), vehicleFacetsQuerySchema.parse(req.query)),
  })),
)

catalogueRouter.get(
  '/vehicles/:id',
  handle(async (req) => ({
    data: await getPublicVehicle(
      createAnonClient(),
      req.params.id,
      vehicleQuerySchema.parse(req.query),
    ),
  })),
)

catalogueRouter.get(
  '/vehicles/:id/reviews',
  handle((req) =>
    listCarReviews(createAnonClient(), req.params.id, listQuerySchema.parse(req.query)),
  ),
)

// Whether a copy of an inspection report is one that was sealed here.
catalogueRouter.get(
  '/verify/inspections/:sha256',
  handle(async (req) => ({
    data: await verifySealedReport(reportFingerprintSchema.parse(req.params).sha256),
  })),
)

catalogueRouter.get(
  '/classes',
  publicCache(60, hasDates),
  handle(async (req) => ({
    data: await listClasses(createAnonClient(), classesQuerySchema.parse(req.query)),
  })),
)

catalogueRouter.get(
  '/classes/:id',
  publicCache(60),
  handle(async (req) => ({ data: await getClass(createAnonClient(), req.params.id) })),
)

// The list of services changes only when the business adds one.
catalogueRouter.get(
  '/services',
  publicCache(3600),
  handle(async () => ({ data: await listServices(createAnonClient()) })),
)

catalogueRouter.get(
  '/locations',
  publicCache(3600),
  handle(async () => ({ data: await listLocations(createAnonClient()) })),
)

// What a renter types is never the same twice, so this is not cached. Cloudflare rate-limits the path.
catalogueRouter.get(
  '/places/autocomplete',
  handle(async (req) => ({ data: await autocompletePlaces(placeQuerySchema.parse(req.query).q) })),
)

// Rates change rarely and feed display only (the quote fixes its own rate), so the edge may keep them.
catalogueRouter.get(
  '/exchange-rates',
  publicCache(3600),
  handle(async () => ({ data: await listDisplayRates(createAnonClient()) })),
)

catalogueRouter.get(
  '/availability',
  handle(async (req) => {
    const { class_id, start_at, end_at } = availabilityQuerySchema.parse(req.query)
    const count = await availableCount(createAnonClient(), {
      classId: class_id,
      startAt: start_at,
      endAt: end_at,
    })
    return { data: { available: count > 0, available_count: count } }
  }),
)

catalogueRouter.post(
  '/quotes',
  handle(async (req) => ({
    data: await createQuote(quoteBodySchema.parse(req.body)),
    status: 201,
  })),
)

catalogueRouter.post(
  '/enquiries',
  handle(async (req) => ({
    data: await createPublicEnquiry(createEnquirySchema.parse(req.body)),
    status: 201,
  })),
)
