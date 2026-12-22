import { missingCompanyDetails } from '@fika/shared'
import { countRows } from '../lib/counts.js'
import { listPage } from '../lib/pagination.js'
import { unwrap } from '../lib/supabase.js'
import { findOne } from './records.js'
import { getOperatorServices } from './services.js'
import { searchWords } from './vehicle-search.js'

// The admin's view of the rental companies on the platform. The figures are worked out by the database, one row each
// (`admin_companies`), so a page of companies is one query.

const STATUSES = ['pending', 'approved', 'rejected', 'suspended']

// How many of a company's newest cars and bookings, and changes of standing, its page shows.
const RECENT = 10

const withMissing = (company) => ({ ...company, missing_details: missingCompanyDetails(company) })

/** Companies newest first, optionally only one status or those whose name holds the words. */
export async function listCompanies(db, { status, q, limit, cursor }) {
  let query = db.from('admin_companies').select('*')
  if (status) query = query.eq('status', status)
  const words = searchWords(q)
  if (words) query = query.ilike('business_name', `%${words}%`)
  const page = await listPage(query, { limit, cursor })
  return { ...page, data: page.data.map(withMissing) }
}

/** How many companies stand in each status. */
export async function countCompanies(db) {
  const counts = await Promise.all(
    STATUSES.map((status) => countRows(db, 'operators', (q) => q.eq('status', status))),
  )
  return Object.fromEntries(STATUSES.map((status, index) => [status, counts[index]]))
}

const newest = async (query) =>
  unwrap(
    await query
      .order('created_at', { ascending: false })
      .order('id', { ascending: false })
      .limit(RECENT),
  )

function companyParts(db, id) {
  const own = (table, columns) => db.from(table).select(columns).eq('operator_id', id)
  const cars = own('vehicles', 'id, registration, make, model, status, daily_rate_kes')
  return {
    team: newest(own('profiles', 'id, full_name, email, phone, deleted_at')),
    cars: newest(cars.is('deleted_at', null)),
    bookings: newest(own('bookings', 'id, reference, status, start_at, end_at, total_kes')),
    history: newest(own('operator_status_history', 'id, status, reason, actor, created_at')),
    services: getOperatorServices(db, id),
  }
}

/** One company with its figures, team, services, newest cars and bookings, and how its standing changed. */
export async function getCompanyRecord(db, id) {
  const company = await findOne(db, { table: 'admin_companies', columns: '*', id })
  const parts = companyParts(db, id)
  const values = await Promise.all(Object.values(parts))
  const named = Object.keys(parts).map((key, index) => [key, values[index]])
  return { ...withMissing(company), ...Object.fromEntries(named) }
}
