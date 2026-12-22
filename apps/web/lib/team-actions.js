import { revalidatePath } from 'next/cache'
import { adminSend } from '@/lib/admin-send'

// The two teams (the platform's and a rental company's) are changed the same way. `team` is { path, page }: the API's
// address of the team and the page that shows it.

export async function sendInvitation({ path, page }, input) {
  const result = await adminSend('POST', path, input)
  if (result.error) return result
  revalidatePath(page)
  return { status: 'invited' }
}

/** Sends an invitation again, or saves the change the pressed button names, checked by `schema`. */
export async function changeMember(team, formData, { schema, failed }) {
  const id = encodeURIComponent(formData.get('id'))
  if (formData.get('resend')) {
    const result = await adminSend('POST', `${team.path}/${id}/invite`)
    return result.error ? result : { status: 'invited' }
  }
  const role = formData.get('role')
  const active = formData.get('active')
  const input = schema.safeParse({
    ...(role && { role }),
    ...(active && { active: active === 'true' }),
  })
  if (!input.success) return { error: failed }
  const result = await adminSend('PATCH', `${team.path}/${id}`, input.data)
  if (result.error) return result
  revalidatePath(team.page)
  return { status: 'done' }
}
