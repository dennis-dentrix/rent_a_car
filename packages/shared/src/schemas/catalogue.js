import { z } from 'zod'
import {
  DRIVER_CHOICES,
  FUEL_TYPES,
  MAX_SAVED_CARS,
  TRANSMISSIONS,
  VEHICLE_SORTS,
} from '../constants.js'
import { SERVICE_IDS } from '../services.js'
import { CURRENCIES, isoDateTime, pageFields, stayFields } from './common.js'

const datesTogether = (value) => Boolean(value.from) === Boolean(value.to)

export const classesQuerySchema = z
  .strictObject({
    city: z.string().min(1).optional(),
    service: z.enum(SERVICE_IDS).optional(),
    from: isoDateTime.optional(),
    to: isoDateTime.optional(),
    currency: z.enum(CURRENCIES).default('KES'),
  })
  .refine(datesTogether, { message: 'Send both from and to, or neither.' })

const stayQuery = {
  from: isoDateTime.optional(),
  to: isoDateTime.optional(),
  with_chauffeur: z
    .enum(['true', 'false'])
    .transform((value) => value === 'true')
    .optional(),
}
const checksStay = (schema) =>
  schema
    .refine(datesTogether, { message: 'Send both from and to, or neither.' })
    .refine((query) => !query.from || new Date(query.to) > new Date(query.from), {
      message: 'to must be after from.',
      path: ['to'],
    })

// What narrows the car list. `types` is one or more car type address words, separated by commas.
export const vehicleFilterFields = {
  types: z
    .string()
    .regex(/^[a-z0-9-]+(,[a-z0-9-]+)*$/)
    .optional(),
  gear: z.enum(TRANSMISSIONS).optional(),
  fuel: z.enum(FUEL_TYPES).optional(),
  driver: z.enum(DRIVER_CHOICES).optional(),
  max: z.coerce.number().int().positive().optional(),
  q: z.string().trim().max(80).optional(),
  sort: z.enum(VEHICLE_SORTS).optional(),
  // Particular cars, such as the ones a visitor saved: ids separated by commas.
  ids: z
    .string()
    .transform((value) => value.split(','))
    .pipe(z.array(z.uuid()).min(1).max(MAX_SAVED_CARS))
    .optional(),
}

/** The cars renters may see; with dates, only those free for them. */
export const vehiclesQuerySchema = checksStay(
  z.strictObject({ ...pageFields, ...stayQuery, ...vehicleFilterFields }),
)
/** What the car list can be narrowed by, for all cars or those free for the dates. */
export const vehicleFacetsQuerySchema = checksStay(
  z.strictObject({ from: stayQuery.from, to: stayQuery.to }),
)
/** One car; with dates, what the stay costs and whether it is free. */
export const vehicleQuerySchema = checksStay(z.strictObject(stayQuery))

export const availabilityQuerySchema = z.strictObject(stayFields)

/** The set of services an operator offers, replaced as a whole. Repeats are ignored. */
export const setOperatorServicesSchema = z.strictObject({
  services: z
    .array(z.enum(SERVICE_IDS))
    .max(SERVICE_IDS.length)
    .transform((list) => [...new Set(list)]),
})
