import { AppError } from '../lib/errors.js'
import { listPage } from '../lib/pagination.js'
import { logger } from '../lib/logger.js'
import { unwrap, withServiceRole } from '../lib/supabase.js'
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

async function inviteByEmail({ email, full_name }) {
  return withServiceRole('invite_staff', async (admin) => {
    const { data, error } = await admin.auth.admin.inviteUserByEmail(email, { data: { full_name } })
    // Supabase sends again to someone who was invited, and refuses once they have accepted.
    if (error?.code === 'email_exists') {
      throw new AppError('CONFLICT', {
        message: 'They have already accepted. They can use "Forgot password" to sign in.',
      })
    }
    if (error) {
      logger.error('invite_failed', { message: error.message })
      throw new AppError('VALIDATION_FAILED', { message: 'The invitation could not be sent.' })
    }
    return data.user.id
  })
}

/**
 * Give a team member a staff or admin role. A person who already has an account is promoted; anyone
 * else is sent an invitation by email. The sign-up trigger makes every new profile a customer, so the
 * role is set here, by an admin, and never from sign-up data.
 */
export async function inviteStaff({ db }, input) {
  const existing = unwrap(
    await db.from('profiles').select('id').eq('email', input.email.toLowerCase()).maybeSingle(),
  )
  const id = existing?.id ?? (await inviteByEmail(input))
  return updateOne(db, 'profiles', STAFF_COLUMNS, id, { role: input.role })
}

async function findMember(db, id) {
  const member = await findOne(db, 'profiles', 'id, email, full_name, role', id)
  if (!['staff', 'admin'].includes(member.role)) throw new AppError('NOT_FOUND')
  return member
}

/** Send the invitation again to a team member who has not accepted it. */
export async function resendInvite({ db }, id) {
  await inviteByEmail(await findMember(db, id))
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
  return updateOne(db, 'profiles', STAFF_COLUMNS, id, changes)
}
