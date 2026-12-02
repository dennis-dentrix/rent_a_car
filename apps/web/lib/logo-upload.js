import { MAX_AVATAR_BYTES } from '@carvo/shared'
import { requestLogoUploadAction, setLogoAction } from '@/app/console/actions'
import { uploadPicture } from '@/lib/upload'

/** Sends the company's logo. Resolves to { company } or { error: 'type' | 'size' | 'upload' | 'save' }. */
export async function uploadLogo(file) {
  const { data, error } = await uploadPicture(file, {
    maxBytes: MAX_AVATAR_BYTES,
    request: requestLogoUploadAction,
    save: setLogoAction,
  })
  return error ? { error } : { company: data }
}
