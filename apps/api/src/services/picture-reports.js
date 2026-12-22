import { removeStoredFiles } from '../lib/storage.js'
import { unwrap } from '../lib/supabase.js'

// Reports of public pictures. Anyone sends one; an admin removes the picture or keeps it.

export async function reportPicture(db, { path, reason, details }) {
  unwrap(
    await db.rpc('report_picture', { p_path: path, p_reason: reason, p_details: details ?? null }),
  )
  return { received: true }
}

/** The reports still waiting, newest first. */
export const listPictureReports = async (db) =>
  unwrap(
    await db
      .from('picture_reports')
      .select('id, path, reason, details, created_at')
      .eq('status', 'open')
      .order('created_at', { ascending: false })
      .order('id', { ascending: false })
      .limit(100),
  )

export async function decidePictureReport(db, id, { remove }) {
  const path = unwrap(await db.rpc('decide_picture_report', { p_report_id: id, p_remove: remove }))
  if (path) await removeStoredFiles([path])
  return { id, status: remove ? 'removed' : 'kept' }
}
