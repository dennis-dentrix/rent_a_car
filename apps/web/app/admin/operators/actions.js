'use server'

import { cookies } from 'next/headers'
import { revalidatePath } from 'next/cache'
import { reviewOperatorSchema } from '@fika/shared'
import { copy } from '@/copy/en'
import { apiSend } from '@/lib/api'
import { readTokens } from '@/lib/auth/cookies'
import { problemFor } from '@/lib/problem'

const text = copy.adminCompanies

/** An admin approves, rejects, suspends, or reinstates a company. A "no" must say why; the API checks the move. */
export async function reviewOperatorAction(_state, formData) {
  const reason = (formData.get('reason') ?? '').trim()
  const input = reviewOperatorSchema.safeParse({
    to: formData.get('to'),
    ...(reason ? { reason } : {}),
  })
  if (!input.success) return { error: text.errors.reason }
  const token = readTokens(await cookies()).accessToken
  const result = await apiSend('POST', `/admin/operators/${formData.get('id')}/review`, {
    token,
    body: input.data,
  })
  if (result.error) return { error: problemFor(result) }
  revalidatePath('/admin/operators', 'layout')
  return { status: 'done' }
}
