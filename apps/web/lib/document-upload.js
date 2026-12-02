import { DOCUMENT_CONTENT_TYPES, MAX_FILE_BYTES } from '@carvo/shared'
import { completeDocumentAction, requestDocumentAction } from '@/app/(site)/account/actions'
import { sendToLink } from '@/lib/upload'

/** Why a file cannot be sent as a document ('type' or 'size'), or null when it can. */
export function checkDocument(file) {
  if (!DOCUMENT_CONTENT_TYPES.includes(file.type)) return 'type'
  return file.size > MAX_FILE_BYTES ? 'size' : null
}

/**
 * Sends one file of an ID or licence for a booking. Resolves to { error: 'type' | 'size' | 'upload' } or {}.
 * `onStage` is told 'uploading' (with a percentage) and 'processing' as the steps happen.
 */
export async function uploadDocument(file, { bookingId, type, onStage, signal }) {
  const problem = checkDocument(file)
  if (problem) return { error: problem }
  const declaration = { content_type: file.type, size_bytes: file.size }
  const link = await requestDocumentAction({ type, booking_id: bookingId, ...declaration })
  const onProgress = onStage && ((percent) => onStage('uploading', percent))
  if (link.error || !(await sendToLink(link.data, file, { onProgress, signal }))) {
    return { error: 'upload' }
  }
  onStage?.('processing')
  const done = await completeDocumentAction(link.data.id, bookingId)
  return done.error ? { error: 'upload' } : {}
}
