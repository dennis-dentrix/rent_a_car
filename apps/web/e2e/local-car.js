// A priced car of the seeded rental company, listed through the API for one test run.
const COMPANY = { email: 'operator@example.test', password: 'Passw0rd!local' }

async function call(url, { method = 'GET', headers = {}, body } = {}) {
  const response = await fetch(url, {
    method,
    headers: { 'content-type': 'application/json', ...headers },
    ...(body ? { body: JSON.stringify(body) } : {}),
  })
  const json = await response.json()
  if (!response.ok) throw new Error(`${method} ${url}: ${response.status} ${JSON.stringify(json)}`)
  return json
}

async function companyHeaders() {
  const { access_token: token } = await call(
    `${process.env.E2E_SUPABASE_URL}/auth/v1/token?grant_type=password`,
    {
      method: 'POST',
      headers: { apikey: process.env.E2E_SUPABASE_PUBLISHABLE_KEY },
      body: COMPANY,
    },
  )
  return { authorization: `Bearer ${token}` }
}

const api = (path) => `${process.env.E2E_API_URL}/api/v1${path}`

export async function listCar() {
  const headers = await companyHeaders()
  const { data: classes } = await call(api('/classes'))
  // The `API-` start lets the database tests clear it away with their own rows.
  const plate = `API-E2E-${Date.now().toString(36).toUpperCase()}`
  const { data: car } = await call(api('/operator/vehicles'), {
    method: 'POST',
    headers,
    body: {
      registration: plate,
      chassis_number: `${plate}-CHASSIS`,
      class_id: classes.find((item) => item.slug === 'executive-sedan').id,
      daily_rate_kes: 4000,
      make: 'Toyota',
      model: 'Axio',
    },
  })
  return car.id
}

// Its booking is kept, as bookings are; the car is only taken off the list.
export async function unlistCar(id) {
  await call(api(`/operator/vehicles/${id}`), {
    method: 'PATCH',
    headers: await companyHeaders(),
    body: { status: 'retired' },
  })
}
