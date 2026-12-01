import * as shared from '@carvo/shared'
import { describe, expect, it } from 'vitest'
import {
  DATES,
  IDS,
  asCustomer,
  call,
  errorOf,
  get,
  officeQuote,
  postQuote,
  query,
  signIn,
  withApi,
  createCarBooking,
} from './api-client.js'

// Bookings are made through the API on separate connections, so they cannot be rolled back.
const db = withApi()

// A car of the seeded rental company, with its own daily price. Test cleanup removes `API-` cars.
const SEED_FLEET = 'bbbbbbbb-bbbb-4bbb-8bbb-000000000001'
async function pricedCar(dailyKes = 4000, plate = 'API-CAR1') {
  const { rows } = await db.query(
    `insert into vehicles (registration, chassis_number, class_id, operator_id, daily_rate_kes)
     values ($4, $5, $1, $2, $3) returning id`,
    [IDS.SEDAN, SEED_FLEET, dailyKes, plate, `API-CHASSIS-${plate}`],
  )
  return rows[0].id
}
const quoteCar = (vehicle_id) => postQuote(officeQuote({ class_id: undefined, vehicle_id }))

describe('POST /quotes for a particular car', () => {
  it("charges the car's own daily price", async () => {
    const { status, body } = await quoteCar(await pricedCar())
    expect([status, body.data.total_kes, body.data.availability]).toEqual([201, 12000, true])
  })

  it('does not offer a car without a price', async () => {
    expect(errorOf(await quoteCar(await pricedCar(null)))).toEqual([404, 'NOT_FOUND'])
  })

  it.each([
    ['both a class and a car', { vehicle_id: IDS.KAA_001 }],
    ['neither a class nor a car', { class_id: undefined }],
  ])('rejects %s', async (_name, body) => {
    expect(errorOf(await postQuote(officeQuote(body)))).toEqual([400, 'VALIDATION_FAILED'])
  })
})

describe('changing the dates of a booked car', () => {
  it("prices the new dates from the same car's price today", async () => {
    const car = await pricedCar()
    const quote = await quoteCar(car)
    const booked = await createCarBooking(quote.body.data.id)
    await db.query('update vehicles set daily_rate_kes = 5000 where id = $1', [car])
    const dates = { start_at: '2027-04-01T08:00:00+03:00', end_at: '2027-04-04T08:00:00+03:00' }
    const { body } = await asCustomer('PATCH', `/bookings/${booked.body.data.id}`, dates)
    expect(body.data.booking.total_kes).toBe(15000)
  })
})

describe('the answers the web app depends on', () => {
  it('match the shared response schemas', async () => {
    const car = await pricedCar()
    const quote = await quoteCar(car)
    const booked = await createCarBooking(quote.body.data.id)
    const answers = [
      [shared.carListResponseSchema, await get('/vehicles')],
      [shared.carResponseSchema, await get(`/vehicles/${car}`)],
      [shared.carFacetsResponseSchema, await get('/vehicles/facets')],
      [shared.classListResponseSchema, await get('/classes')],
      [shared.classResponseSchema, await get(`/classes/${IDS.SEDAN}`)],
      [shared.ratesResponseSchema, await get('/exchange-rates')],
      [shared.locationListResponseSchema, await get('/locations')],
      [shared.quoteResponseSchema, quote],
      [shared.bookingResponseSchema, booked],
      [shared.bookingListResponseSchema, await asCustomer('GET', '/bookings')],
      [shared.tripResponseSchema, await asCustomer('GET', `/bookings/${booked.body.data.id}`)],
    ]
    for (const [schema, answer] of answers) {
      expect(schema.safeParse(answer.body.data).error).toBeUndefined()
    }
  })
})

describe('rating a hire', () => {
  it('is for the renter once the car is back, once, and can be hidden by staff', async () => {
    const car = await pricedCar()
    const { id } = (await createCarBooking((await quoteCar(car)).body.data.id)).body.data
    const rate = () => asCustomer('POST', `/bookings/${id}/review`, { rating: 4, comment: 'Clean' })
    expect(errorOf(await rate())).toEqual([422, 'REVIEW_NOT_ALLOWED'])
    await db.query('set session_replication_role = replica')
    await db.query("update bookings set status = 'returned' where id = $1", [id])
    await db.query('set session_replication_role = origin')
    expect((await rate()).status).toBe(201)
    expect(errorOf(await rate())).toEqual([409, 'CONFLICT'])
    const shown = async () => (await get(`/vehicles/${car}`)).body.data.rating
    expect(await shown()).toEqual({ average: 4, count: 1 })
    const [review] = (await get(`/vehicles/${car}/reviews`)).body.data
    expect(review).not.toHaveProperty('customer_id')
    const token = await signIn('staff@example.test')
    const hide = { body: { is_hidden: true }, token }
    expect((await call('PATCH', `/staff/reviews/${review.id}`, hide)).status).toBe(200)
    expect(await shown()).toBeNull()
  })
})

describe('a company’s pinned place', () => {
  const company = async (body) =>
    call('PATCH', '/operator/company', { body, token: await signIn('operator@example.test') })

  it('is shown on its listed cars, and taken away again', async () => {
    const car = await pricedCar()
    const shown = async () => (await get(`/vehicles/${car}`)).body.data.pin
    expect(errorOf(await company({ latitude: -1.267 }))).toEqual([400, 'VALIDATION_FAILED'])
    expect((await company({ latitude: -1.267, longitude: 36.81 })).status).toBe(200)
    expect(await shown()).toEqual({ latitude: -1.267, longitude: 36.81 })
    await company({ latitude: null, longitude: null })
    expect(await shown()).toBeNull()
  })
})

describe('searching the car list', () => {
  const idsFor = async (params) => (await get(`/vehicles${query(params)}`)).body

  it('narrows and pages by price across more than one page', async () => {
    const dear = await pricedCar(6000, 'API-CAR2')
    const cheap = await pricedCar(4000)
    const first = await idsFor({ sort: 'price_low', max: 6000, limit: 1, q: 'API' })
    expect(first.data).toEqual([])
    const page = await idsFor({ sort: 'price_low', max: 6000, limit: 1 })
    const next = await idsFor({
      sort: 'price_low',
      max: 6000,
      limit: 1,
      cursor: page.meta.next_cursor,
    })
    expect([page.data[0].id, next.data[0].id]).toEqual([cheap, dear])
    expect((await idsFor({ max: 5000 })).data.map((car) => car.id)).toEqual([cheap])
    expect((await idsFor({ fuel: 'electric' })).data).toEqual([])
    expect((await idsFor({ ids: dear })).data.map((car) => car.id)).toEqual([dear])
  })

  it('says how many cars each type has and what they cost', async () => {
    await pricedCar(6000, 'API-CAR2')
    await pricedCar(4000)
    const [sedan] = (await get('/vehicles/facets')).body.data.filter(
      (entry) => entry.class.slug === 'executive-sedan',
    )
    expect(sedan).toMatchObject({ cars: 2, lowest_kes: 4000, highest_kes: 6000 })
  })
})

describe('a search for a time that has gone', () => {
  it('gives no price for a pickup that has passed', async () => {
    const past = query({ from: '2020-01-01T08:00:00+03:00', to: '2020-01-02T08:00:00+03:00' })
    const car = await pricedCar()
    for (const path of [`/vehicles${past}`, `/vehicles/${car}${past}`]) {
      expect(errorOf(await get(path))).toEqual([400, 'VALIDATION_FAILED'])
    }
  })
})

describe('the rules a renter books under', () => {
  const addPolicy = (classId, kmLimit, rules) =>
    db.query(
      `insert into operator_policies (operator_id, class_id, daily_km_limit, fuel_policy, rules)
       values ($1, $2, $3, $4, $5)`,
      [SEED_FLEET, classId, kmLimit, classId ? null : 'full_to_full', rules],
    )

  it('are shown on the car, and kept on the booking when the company changes them', async () => {
    await db.query('delete from operator_policies where operator_id = $1', [SEED_FLEET])
    await addPolicy(null, 300, ['No smoking'])
    await addPolicy(IDS.SEDAN, 150, [])
    const car = await pricedCar()
    const rules = { daily_km_limit: 150, fuel_policy: 'full_to_full', rules: ['No smoking'] }
    expect((await get(`/vehicles/${car}`)).body.data.rules).toMatchObject(rules)
    const { id } = (await createCarBooking((await quoteCar(car)).body.data.id)).body.data
    await db.query('delete from operator_policies where operator_id = $1', [SEED_FLEET])
    expect((await asCustomer('GET', `/bookings/${id}`)).body.data.terms).toMatchObject(rules)
  })
})

describe('hiring a car with a chauffeur', () => {
  const offered = async () => {
    const car = await pricedCar()
    await db.query(
      "update vehicles set chauffeur_option = 'both', chauffeur_daily_kes = 3000 where id = $1",
      [car],
    )
    return car
  }
  const stay = query({ from: DATES.START, to: DATES.END_3_DAYS })

  it('shows the same total on the car page as on the quote', async () => {
    const car = await offered()
    const page = await get(`/vehicles/${car}${stay}&with_chauffeur=true`)
    const quote = await postQuote(
      officeQuote({ class_id: undefined, vehicle_id: car, with_chauffeur: true }),
    )
    expect(page.body.data).toMatchObject({ days: 3, total_kes: 21000, is_free: true })
    expect(quote.body.data.total_kes).toBe(21000)
  })

  it('is refused for a car that offers none', async () => {
    const car = await pricedCar()
    const body = officeQuote({ class_id: undefined, vehicle_id: car, with_chauffeur: true })
    expect(errorOf(await postQuote(body))).toEqual([400, 'VALIDATION_FAILED'])
  })
})

describe('booking a particular car', () => {
  const book = async (details) => {
    const quote = await quoteCar(await pricedCar())
    return createCarBooking(quote.body.data.id, details)
  }

  it('is confirmed at once', async () => {
    const { status, body } = await book()
    expect([status, body.data.status, body.data.destination]).toEqual([
      201,
      'confirmed',
      'Naivasha',
    ])
  })

  it('shows the renter the car and how to reach the company', async () => {
    const booked = await book()
    const { body } = await asCustomer('GET', `/bookings/${booked.body.data.id}`)
    expect(body.data.car).toMatchObject({ registration: 'API-CAR1' })
    expect(body.data.company).toEqual({ name: 'Seed Fleet', phone: '+254700000005' })
  })

  it.each(['instant', 'request'])('is made once when sent twice (%s)', async (mode) => {
    const car = await pricedCar()
    await db.query('update vehicles set booking_mode = $2 where id = $1', [car, mode])
    const send = async () => createCarBooking((await quoteCar(car)).body.data.id)
    const [first, second] = [await send(), await send()]
    expect(second.body.data.id).toBe(first.body.data.id)
  })

  it('needs a date of birth', async () => {
    expect(errorOf(await book({ date_of_birth: undefined }))).toEqual([400, 'VALIDATION_FAILED'])
  })

  it('says so when the renter is too young', async () => {
    expect(errorOf(await book({ date_of_birth: '2012-01-01' }))).toEqual([422, 'UNDER_MINIMUM_AGE'])
  })
})

describe('a company running its hire', () => {
  const bookedHire = async () => {
    const quote = await quoteCar(await pricedCar())
    const booked = await createCarBooking(quote.body.data.id)
    return `/operator/bookings/${booked.body.data.id}`
  }
  const company = async (method, path, body) =>
    call(method, path, { body, token: await signIn('operator@example.test') })

  it('says what is missing before the car can be ready, and records a payment', async () => {
    const path = await bookedHire()
    const early = await company('PATCH', `${path}/status`, { to_status: 'ready' })
    expect(errorOf(early)).toEqual([422, 'DOCUMENTS_NOT_VERIFIED'])
    const paid = await company('POST', `${path}/payments`, { method: 'cash', amount_kes: 5000 })
    expect([paid.status, paid.body.data.payments[0].amount_kes]).toEqual([201, 5000])
    expect((await company('GET', `${path}/documents`)).body.data).toEqual([])
  })

  it('is closed to the renter', async () => {
    const path = await bookedHire()
    expect((await asCustomer('GET', `${path}/documents`)).status).toBe(403)
  })
})

describe('what a car type costs', () => {
  it("is its cheapest listed car's daily price, converted when USD is chosen", async () => {
    await pricedCar(6000, 'API-CAR2')
    await pricedCar(4000)
    const sedan = async (currency) =>
      (await get(`/classes${query({ currency })}`)).body.data.find((item) => item.id === IDS.SEDAN)
    expect((await sedan('KES')).price_per_day_kes).toBe(4000)
    expect(await sedan('USD')).toMatchObject({ price_per_day_display: 31, display_currency: 'USD' })
    expect((await get(`/classes/${IDS.SEDAN}`)).body.data.price_per_day_kes).toBe(4000)
  })
})

describe('a company blocking dates', () => {
  const company = async (method, path, body) =>
    call(method, path, { body, token: await signIn('operator@example.test') })

  it('shows them on its calendar, refuses booked days, and frees them again', async () => {
    const car = await pricedCar()
    const block = { vehicle_id: car, start_date: '2027-03-02', end_date: '2027-03-03' }
    const made = await company('POST', '/operator/blocks', block)
    expect(made.status).toBe(201)
    const { body } = await company('GET', '/operator/calendar?from=2027-03-01')
    expect(body.data.blocks.map((entry) => entry.id)).toEqual([made.body.data.id])
    expect(errorOf(await company('POST', '/operator/blocks', block))).toEqual([409, 'CONFLICT'])
    expect((await company('DELETE', `/operator/blocks/${made.body.data.id}`)).status).toBe(200)
  })
})

describe('news of a booking', () => {
  const company = async (path, body) =>
    call('POST', `/operator/bookings/${path}`, {
      body,
      token: await signIn('operator@example.test'),
    })

  it('tells the renter when the company answers, until the booking is opened', async () => {
    const car = await pricedCar()
    await db.query("update vehicles set booking_mode = 'request' where id = $1", [car])
    const { id } = (await createCarBooking((await quoteCar(car)).body.data.id)).body.data
    await company(`${id}/answer`, { accept: true })
    const alerts = async () => (await asCustomer('GET', '/me/alerts')).body.data.booking_updates
    expect(await alerts()).toBe(1)
    expect((await asCustomer('GET', '/bookings')).body.data[0]).toMatchObject({ has_news: true })
    expect((await asCustomer('POST', `/bookings/${id}/seen`)).status).toBe(200)
    expect(await alerts()).toBe(0)
  })
})

describe('the renter’s list of bookings', () => {
  it('names the car and the company of each, without its number plate', async () => {
    await createCarBooking((await quoteCar(await pricedCar())).body.data.id)
    const [listed] = (await asCustomer('GET', '/bookings')).body.data
    expect(listed.company).toEqual({ name: 'Seed Fleet' })
    expect(listed.car).toHaveProperty('photo_paths')
    expect(listed.car).not.toHaveProperty('registration')
  })
})
