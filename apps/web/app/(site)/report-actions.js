'use server'

import { apiSend } from '@/lib/api'
import { problemFor } from '@/lib/problem'

/** A visitor's report of a public picture. No sign-in is needed, and none is sent. */
export async function reportPictureAction(report) {
  const result = await apiSend('POST', '/picture-reports', { body: report })
  return result.error ? { error: problemFor(result) } : { ok: true }
}
