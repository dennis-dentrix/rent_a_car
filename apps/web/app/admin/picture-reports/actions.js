'use server'

import { revalidatePath } from 'next/cache'
import { adminSend } from '@/lib/admin-send'

/** An admin removes a reported picture or keeps it. */
export async function decidePictureReportAction(_state, formData) {
  const id = encodeURIComponent(formData.get('id'))
  const body = { remove: formData.get('decision') === 'remove' }
  const result = await adminSend('POST', `/admin/picture-reports/${id}/decide`, body)
  if (result.error) return result
  revalidatePath('/admin/picture-reports')
  return { status: 'done' }
}
