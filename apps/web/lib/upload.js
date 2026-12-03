import { BLOG_IMAGE_CONTENT_TYPES } from '@carvo/shared'
import { reencode } from '@/lib/image'

// Sending a picture from the browser to a signed link, shared by guide pictures and profile pictures.

/** Why a picture cannot be sent, as a short name ('type' or 'size'), or null when it can. */
export function checkPicture(file, maxBytes) {
  if (!BLOG_IMAGE_CONTENT_TYPES.includes(file.type)) return 'type'
  if (file.size > maxBytes) return 'size'
  return null
}

// The link carries the file's length already; a browser sets that header itself and refuses to have it set.
const withoutLength = ({ 'Content-Length': _length, ...headers }) => headers

const UPLOAD_TIMEOUT_MS = 120_000

// Only the older request object reports how much of a file has gone.
function sendWithProgress(link, file, { onProgress, signal }) {
  return new Promise((resolve) => {
    const request = new XMLHttpRequest()
    signal?.addEventListener('abort', () => request.abort())
    request.open('PUT', link.upload_url)
    Object.entries(withoutLength(link.required_headers)).forEach(([name, value]) =>
      request.setRequestHeader(name, value),
    )
    request.upload.onprogress = (event) =>
      event.lengthComputable && onProgress(Math.round((event.loaded / event.total) * 100))
    request.onload = () => resolve(request.status >= 200 && request.status < 300)
    request.onerror = request.ontimeout = request.onabort = () => resolve(false)
    request.timeout = UPLOAD_TIMEOUT_MS
    request.send(file)
  })
}

/**
 * Sends the file to the link the server made. True when the storage accepted it. With `onProgress`, it is told the
 * percentage sent as it goes; with `signal`, aborting it stops the send.
 */
export async function sendToLink(link, file, { onProgress, signal } = {}) {
  if (onProgress) return sendWithProgress(link, file, { onProgress, signal })
  try {
    const sent = await fetch(link.upload_url, {
      method: 'PUT',
      headers: withoutLength(link.required_headers),
      body: file,
      signal,
    })
    return sent.ok
  } catch {
    return false
  }
}

/**
 * Sends a public picture: draw it afresh to `shape` (see `reencode`), ask for a link, send it, save it. Resolves to { data } with what saving
 * returned, or { error: 'type' | 'size' | 'upload' | 'save', message } with the server's reason when it gave one.
 * `onStage` is told 'uploading' (with a percentage) and 'processing' as the steps happen.
 */
export async function uploadPicture(file, options) {
  const { maxBytes, shape, request, save, onStage, signal } = options
  const problem = checkPicture(file, maxBytes)
  if (problem) return { error: problem }
  const picture = await reencode(file, shape).catch(() => null)
  if (!picture) return { error: 'type' }
  const declaration = { content_type: picture.type, size_bytes: picture.size }
  const link = await request(declaration)
  if (link.error) return { error: 'upload', message: link.error }
  const onProgress = onStage && ((percent) => onStage('uploading', percent))
  if (!(await sendToLink(link.data, picture, { onProgress, signal }))) return { error: 'upload' }
  onStage?.('processing')
  const saved = await save({ ...declaration, storage_path: link.data.storage_path })
  return saved.error ? { error: 'save', message: saved.error } : { data: saved.data }
}
