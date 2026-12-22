import { AppError } from '../lib/errors.js'
import { listPage } from '../lib/pagination.js'
import { unwrap } from '../lib/supabase.js'
import { inviteByEmail } from './invitations.js'
import { findOne, updateOne } from './records.js'

const STAFF_COLUMNS = 'id, full_name, email, phone, role, deleted_at, created_at'

/** The team, each marked `is_invite_pending` until their invitation has been accepted. */
export async function listStaff({ db }, { limit, cursor }) {
  const query = db.from('profiles').select(STAFF_COLUMNS).in('role', ['staff', 'admin'])
  const page = await listPage(query, { limit, cursor })
  const ids = page.data.map((member) => member.id)
  const pending = new Set(unwrap(await db.rpc('pending_invites', { p_ids: ids })))
  const data = page.data.map((member) => ({ ...member, is_invite_pending: pending.has(member.id) }))
  return { ...page, data }
}

/**
 * Give a team member a staff or admin role. A person who already has an account is promoted; anyone
 * else is sent an invitation by email. The sign-up trigger makes every new profile a customer, so the
 * role is set here, by an admin, and never from sign-up data.
 */
export async function inviteStaff({ db }, { email, full_name, role }) {
  const existing = unwrap(
    await db.from('profiles').select('id').eq('email', email.toLowerCase()).maybeSingle(),
  )
  const id = existing?.id ?? (await inviteByEmail(email, { full_name }))
  return updateOne(db, { table: 'profiles', columns: STAFF_COLUMNS, id, values: { role } })
}

async function findMember(db, id) {
  const member = await findOne(db, { table: 'profiles', columns: 'id, email, full_name, role', id })
  if (!['staff', 'admin'].includes(member.role)) throw new AppError('NOT_FOUND')
  return member
}

/** Send the invitation again to a team member who has not accepted it. */
export async function resendInvite({ db }, id) {
  const { email, full_name } = await findMember(db, id)
  await inviteByEmail(email, { full_name })
  return { id }
}

/** Change a team member's role, or switch their access off and on. Admins cannot change themselves. */
export async function updateStaff({ db, user }, id, { role, active }) {
  if (id === user.id) {
    throw new AppError('FORBIDDEN', { message: 'You cannot change your own role or access.' })
  }
  await findMember(db, id)
  const changes = {
    ...(role && { role }),
    ...(active !== undefined && { deleted_at: active ? null : new Date().toISOString() }),
  }
  return updateOne(db, { table: 'profiles', columns: STAFF_COLUMNS, id, values: changes })
}
