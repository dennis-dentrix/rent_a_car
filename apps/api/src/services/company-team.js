import { AppError } from '../lib/errors.js'
import { unwrap, withServiceRole } from '../lib/supabase.js'
import { inviteByEmail } from './invitations.js'
import { findOne } from './records.js'

// A rental company's people. The database decides who may add or switch off whom.

/** The caller's team, each marked owner or not, and whether their invitation is still unaccepted. */
export const listTeam = async ({ db }) => unwrap(await db.rpc('company_team'))

const memberOf = (team, id) => {
  const member = team.find((person) => person.id === id)
  if (!member) throw new AppError('NOT_FOUND')
  return member
}

const asService = (work) =>
  withServiceRole('company_team', async (admin) => unwrap(await work(admin)))

const companyOf = ({ db, operatorId }) =>
  findOne(db, { table: 'operators', columns: 'business_name, status', id: operatorId })

async function linkMember(ownerId, userId) {
  try {
    await asService((admin) =>
      admin.rpc('add_company_member', { p_owner: ownerId, p_user: userId }),
    )
  } catch (error) {
    if (error.code !== 'CONFLICT') throw error
    throw new AppError('CONFLICT', {
      message: 'That email already has an account, so it cannot be added.',
    })
  }
}

/**
 * Invite a new person into the owner's company. Whether there is room is asked before the email goes out. An account
 * that already exists is linked only if it is an invitation whose linking failed before.
 */
export async function inviteMember(auth, { email, full_name }) {
  const owner = auth.user.id
  await asService((admin) => admin.rpc('company_with_room', { p_owner: owner }))
  const existing = await asService((admin) =>
    admin.from('profiles').select('id').eq('email', email.toLowerCase()).maybeSingle(),
  )
  const { business_name: company } = await companyOf(auth)
  const id = existing?.id ?? (await inviteByEmail(email, { full_name, company }))
  await linkMember(owner, id)
  return memberOf(await listTeam(auth), id)
}

/** Send the invitation again to a member who has not accepted it. For the owner of an approved company. */
export async function resendMemberInvite(auth, id) {
  const [team, company] = await Promise.all([listTeam(auth), companyOf(auth)])
  if (!memberOf(team, auth.user.id).is_owner || company.status !== 'approved') {
    throw new AppError('FORBIDDEN')
  }
  const { email, full_name } = memberOf(team, id)
  await inviteByEmail(email, { full_name, company: company.business_name })
  return { id }
}

/** Switch a member's access off or on. */
export async function setMemberAccess(auth, id, { active }) {
  unwrap(await auth.db.rpc('set_company_member_access', { p_user: id, p_active: active }))
  return memberOf(await listTeam(auth), id)
}
