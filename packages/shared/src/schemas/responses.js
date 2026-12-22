import { z } from 'zod'
import { BOOKING_STATUSES } from '../constants.js'

// What the web app must find in an answer before it shows a price or follows a booking. Only the fields it depends
// on are named; the rest pass through.

const kes = z.int().nonnegative()

export const carResponseSchema = z.looseObject({
  id: z.string(),
  daily_rate_kes: kes.nullish(),
  total_kes: kes.optional(),
  is_free: z.boolean().optional(),
  pin: z.looseObject({ latitude: z.number(), longitude: z.number() }).nullish(),
  rating: z.looseObject({ average: z.number(), count: z.int() }).nullish(),
})
export const carListResponseSchema = z.array(carResponseSchema)
const companySummary = {
  id: z.string(),
  business_name: z.string(),
  slug: z.string(),
  car_count: z.int(),
  latitude: z.number().nullish(),
  longitude: z.number().nullish(),
  about: z.string().nullish(),
  logo_path: z.string().nullish(),
  services: z.array(z.string()).optional(),
  cover_paths: z.array(z.string()).optional(),
}
export const companyListResponseSchema = z.array(z.looseObject(companySummary))
export const companyResponseSchema = z.looseObject({
  ...companySummary,
  cars: carListResponseSchema,
})
export const quoteResponseSchema = z.looseObject({ id: z.string(), total_kes: kes })
export const bookingResponseSchema = z.looseObject({ id: z.string() })
export const carFacetsResponseSchema = z.array(
  z.looseObject({
    class: z.looseObject({ slug: z.string(), name: z.string() }),
    cars: z.int(),
    lowest_kes: kes,
    highest_kes: kes,
  }),
)

export const classResponseSchema = z.looseObject({
  id: z.string(),
  name: z.string(),
  slug: z.string(),
  price_per_day_kes: kes.nullable(),
})
export const classListResponseSchema = z.array(classResponseSchema)
// Display rates, keyed by currency. A rate of zero would show every price as nothing.
export const ratesResponseSchema = z.record(
  z.string(),
  z.looseObject({ rate_to_kes: z.number().positive() }),
)
export const locationListResponseSchema = z.array(
  z.looseObject({ id: z.string(), name: z.string(), type: z.string() }),
)

const bookingFields = {
  id: z.string(),
  reference: z.string(),
  status: z.enum(BOOKING_STATUSES),
  start_at: z.string(),
  end_at: z.string(),
  total_kes: kes,
}
export const bookingListResponseSchema = z.array(z.looseObject(bookingFields))
export const tripResponseSchema = z.looseObject({
  ...bookingFields,
  documents: z.array(z.looseObject({ type: z.string(), status: z.string() })),
  payments: z.array(z.looseObject({ status: z.string(), amount_kes: kes })),
})
export const reviewListResponseSchema = z.array(
  z.looseObject({ id: z.string(), rating: z.int().min(1).max(5), comment: z.string().nullable() }),
)
