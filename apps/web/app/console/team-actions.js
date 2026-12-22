'use server'

import { inviteMemberSchema, updateMemberSchema } from '@fika/shared'
import { copy } from '@/copy/en'
import { changeMember, sendInvitation } from '@/lib/team-actions'

const errors = copy.admin.team.errors
const COMPANY_TEAM = { path: '/operator/team', page: '/console/team' }

/** The owner invites a person into the company. */
export async function inviteMemberAction(_state, formData) {
  const values = {
    email: (formData.get('email') ?? '').trim(),
    full_name: (formData.get('full_name') ?? '').trim(),
  }
  const input = inviteMemberSchema.safeParse(values)
  if (!input.success) return { error: errors.email, values }
  const result = await sendInvitation(COMPANY_TEAM, input.data)
  return result.error ? { ...result, values } : result
}

/** The owner sends an invitation again, or switches a member's access off or on. */
export async function updateMemberAction(_state, formData) {
  return changeMember(COMPANY_TEAM, formData, {
    schema: updateMemberSchema,
    failed: errors.generic,
  })
}
