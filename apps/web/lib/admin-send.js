import { cookies } from 'next/headers'
import { apiSend } from '@/lib/api'
import { readTokens } from '@/lib/auth/cookies'
import { problemFor } from '@/lib/problem'

/**
 * One change made by the signed-in person. Resolves to { ok: true } or { error }, a sentence saying why it was not
 * done. `fields` is the API's own per-field list of what was wrong, when it gave one.
 */
export async function adminSend(method, path, body) {
  const token = readTokens(await cookies()).accessToken
  const result = await apiSend(method, path, { token, body })
  if (!result.error) return { ok: true, data: result.data }
  return { error: problemFor(result), fields: result.details }
}
