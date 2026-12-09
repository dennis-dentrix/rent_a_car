import { AppError } from './errors.js'
import { logger } from './logger.js'

// Public pictures are looked at by Google Cloud Vision (SafeSearch) before they are published (owner, 3 December
// 2026). Private files, IDs and licences above all, are never sent. Without a key nothing is checked.
const VISION_URL = 'https://vision.googleapis.com/v1/images:annotate'
const TIMEOUT_MS = 8000

// How sure Google must be before a picture is refused. A car advert may well be a little "racy"; it may not be
// adult or violent. "medical" and "spoof" are left alone.
const REFUSED_FROM = { adult: 'LIKELY', violence: 'LIKELY', racy: 'VERY_LIKELY' }
const SCALE = ['UNKNOWN', 'VERY_UNLIKELY', 'UNLIKELY', 'POSSIBLE', 'LIKELY', 'VERY_LIKELY']

/** Which of the checked kinds Google is sure enough about. An empty list means the picture may be published. */
export const refusedKinds = (verdict) =>
  Object.entries(REFUSED_FROM)
    .filter(([kind, from]) => SCALE.indexOf(verdict[kind]) >= SCALE.indexOf(from))
    .map(([kind]) => kind)

export const isScreeningOn = () => Boolean(process.env.GOOGLE_VISION_API_KEY)

async function verdictFor(bytes) {
  const response = await fetch(VISION_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Goog-Api-Key': process.env.GOOGLE_VISION_API_KEY,
    },
    body: JSON.stringify({
      requests: [
        {
          image: { content: bytes.toString('base64') },
          features: [{ type: 'SAFE_SEARCH_DETECTION' }],
        },
      ],
    }),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  })
  if (!response.ok) throw new Error(`Vision answered ${response.status}`)
  const [result] = (await response.json()).responses ?? []
  if (!result?.safeSearchAnnotation) {
    throw new Error(result?.error?.message ?? 'Vision sent no verdict')
  }
  return result.safeSearchAnnotation
}

const notChecked = () =>
  new AppError('VALIDATION_FAILED', {
    message: 'We could not check that picture just now, so it was not saved. Try again shortly.',
  })

/**
 * The kinds of content this picture is refused for. When the check itself fails the picture is not let through:
 * the person is asked to try again.
 */
export async function screenPicture(bytes) {
  try {
    return refusedKinds(await verdictFor(bytes))
  } catch (error) {
    logger.error('picture_screening_failed', { message: error.message })
    throw notChecked()
  }
}
