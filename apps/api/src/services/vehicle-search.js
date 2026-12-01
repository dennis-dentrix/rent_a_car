import { z } from 'zod'
import { NEWEST } from '../lib/pagination.js'
import { unwrap } from '../lib/supabase.js'

// How the public car list is narrowed and ordered. The one list that may also run by price (owner, 30 November 2026).

const byPrice = (ascending) => ({
  column: 'daily_rate_kes',
  ascending,
  value: z.int().nonnegative(),
})
export const VEHICLE_ORDERS = {
  newest: NEWEST,
  price_low: byPrice(true),
  price_high: byPrice(false),
}

const publicClasses = async (db) =>
  unwrap(await db.from('vehicle_classes').select('id, name, slug').eq('is_public', true))

// Typed words are matched as plain text: anything with a meaning inside a filter is taken out.
export const searchWords = (typed = '') => typed.replace(/[^\p{L}\p{N} -]/gu, '').trim()

function matchWords(query, words, classes) {
  const named = classes.filter((entry) => entry.name.toLowerCase().includes(words.toLowerCase()))
  const any = [`make.ilike."%${words}%"`, `model.ilike."%${words}%"`]
  if (named.length) any.push(`class_id.in.(${named.map((entry) => entry.id).join(',')})`)
  return query.or(any.join(','))
}

// A car whose company said nothing about drivers is taken as self-drive.
function matchDriver(query, driver) {
  if (driver === 'chauffeur_driven') return query.in('chauffeur_option', ['chauffeur', 'both'])
  if (driver !== 'self_drive') return query
  return query.or('chauffeur_option.is.null,chauffeur_option.neq.chauffeur')
}

/** The car query with each chosen filter applied; an empty choice matches everything. */
export async function narrowCars(db, cars, { ids, types, gear, fuel, driver, max, q }) {
  const words = searchWords(q)
  const classes = types || words ? await publicClasses(db) : []
  let query = matchDriver(cars, driver)
  if (ids) query = query.in('id', ids)
  if (types) {
    const wanted = types.split(',')
    const ids = classes.filter((entry) => wanted.includes(entry.slug)).map((entry) => entry.id)
    query = query.in('class_id', ids)
  }
  if (gear) query = query.eq('transmission', gear)
  if (fuel) query = query.eq('fuel_type', fuel)
  if (max) query = query.lte('daily_rate_kes', max)
  // Wrapped, because a query builder would run if it were returned bare from an async function.
  return { query: words ? matchWords(query, words, classes) : query }
}

/** Each public car type with how many cars it has and their price range, for all cars or those free for the dates. */
export async function listCarFacets(db, { from, to }) {
  const [rows, classes] = await Promise.all([
    db.rpc('car_facets', { p_start: from ?? null, p_end: to ?? null }).then(unwrap),
    publicClasses(db),
  ])
  const named = new Map(classes.map((entry) => [entry.id, entry]))
  return rows
    .filter((row) => named.has(row.class_id))
    .map(({ class_id: id, ...counts }) => ({ class: named.get(id), ...counts }))
}
