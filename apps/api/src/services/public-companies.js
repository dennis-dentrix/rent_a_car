import { AppError } from '../lib/errors.js'
import { listPage } from '../lib/pagination.js'
import { unwrap } from '../lib/supabase.js'
import { listPublicVehicles } from './public-vehicles.js'

const COLUMNS =
  'id, business_name, slug, latitude, longitude, car_count, created_at, about, logo_path, services'
// A company's page shows its newest cars; the rest are found by searching the car list.
const CARS_SHOWN = 24

/** The companies renters may see: approved, with at least one listed car. Newest first. */
export const listPublicCompanies = (db, { limit, cursor }) =>
  listPage(db.from('public_companies').select(COLUMNS), { limit, cursor })

const newestCarIds = async (db, slug) =>
  unwrap(
    await db
      .from('public_company_cars')
      .select('vehicle_id')
      .eq('company_slug', slug)
      .order('created_at', { ascending: false })
      .limit(CARS_SHOWN),
  ).map((row) => row.vehicle_id)

/** One company by its address word, with its newest cars. A company that is not listed is not found. */
export async function getPublicCompany(db, slug) {
  const company = unwrap(
    await db.from('public_companies').select(COLUMNS).eq('slug', slug).maybeSingle(),
  )
  if (!company) throw new AppError('NOT_FOUND')
  const ids = await newestCarIds(db, slug)
  const { data: cars } = await listPublicVehicles(db, { ids, limit: CARS_SHOWN })
  return { ...company, cars }
}
