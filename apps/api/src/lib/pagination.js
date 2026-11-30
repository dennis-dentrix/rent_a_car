import { z } from 'zod'
import { fieldError } from './errors.js'
import { unwrap } from './supabase.js'

// Cursor pagination (docs/api-spec.md section 1). The cursor is opaque to clients.
// The default and maximum page sizes are in the shared package.

// A cursor ends up inside a database filter, so both parts are strictly validated.
const TIMESTAMP = /^\d{4}-\d{2}-\d{2}T[\d:.]+(Z|\+00:00)$/

/** The order of every list, unless one says otherwise: newest first. `value` checks what a cursor carries. */
export const NEWEST = { column: 'created_at', ascending: false, value: z.string().regex(TIMESTAMP) }

export const encodeCursor = (row, { column } = NEWEST) =>
  Buffer.from(JSON.stringify({ t: row[column], id: row.id })).toString('base64url')

export function decodeCursor(cursor, { value } = NEWEST) {
  try {
    const { t, id } = JSON.parse(Buffer.from(cursor, 'base64url').toString())
    return { value: value.parse(t), id: z.uuid().parse(id) }
  } catch {
    throw fieldError('cursor', 'This cursor is not valid.')
  }
}

/**
 * Turn `limit + 1` fetched rows (in order) into a page and the cursor for the next one.
 * Fetching one extra row is how we know whether a next page exists.
 */
export function toPage(rows, limit, order = NEWEST) {
  const page = rows.slice(0, limit)
  const next = rows.length > limit ? encodeCursor(page[page.length - 1], order) : null
  return { data: page, meta: { next_cursor: next } }
}

/**
 * Run a select query in `order` (newest first unless given), starting after `cursor`. The selected columns must
 * include `id` and the ordered column. Returns `{ data, meta }` for the response envelope.
 */
export async function listPage(query, { limit, cursor, order = NEWEST }) {
  const { column, ascending } = order
  let paged = query
    .order(column, { ascending })
    .order('id', { ascending })
    .limit(limit + 1)
  if (cursor) {
    const { value, id } = decodeCursor(cursor, order)
    const after = ascending ? 'gt' : 'lt'
    paged = paged.or(`${column}.${after}."${value}",and(${column}.eq."${value}",id.${after}.${id})`)
  }
  return toPage(unwrap(await paged), limit, order)
}
