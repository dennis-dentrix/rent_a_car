import { MAX_AVATAR_BYTES } from '@carvo/shared'
import { requestLogoUploadAction, setLogoAction } from '@/app/console/actions'
import { uploadPicture } from '@/lib/upload'

/** Sends the company's logo. Resolves to { company } or { error: 'type' | 'size' | 'upload' | 'save' }. */
export async function uploadLogo(file) {
  const { data, error, message } = await uploadPicture(file, {
    maxBytes: MAX_AVATAR_BYTES,
    // PNG keeps a see-through background, and the rental agreement's PDF can print it (it cannot hold WebP).
    shape: { longestSide: 600, type: 'image/png' },
    request: requestLogoUploadAction,
    save: setLogoAction,
  })
  return error ? { error, message } : { company: data }
}
