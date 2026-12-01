import { AppError } from './errors.js'
import { logger } from './logger.js'

const AUTOCOMPLETE_URL = 'https://places.googleapis.com/v1/places:autocomplete'
const DETAILS_URL = 'https://places.googleapis.com/v1/places'
const TIMEOUT_MS = 3000
const MAX_SUGGESTIONS = 6

const toSuggestion = ({ placePrediction: place }) => ({
  id: place.placeId,
  label: place.structuredFormat?.mainText?.text ?? place.text.text,
  detail: place.structuredFormat?.secondaryText?.text ?? '',
})

/**
 * Places in Kenya that match what the renter has typed, from Google Places. This only helps the renter fill a
 * box, so a missing key, a slow answer, or an error gives an empty list and a log line, never a failed request.
 */
export async function autocompletePlaces(text) {
  const key = process.env.GOOGLE_PLACES_API_KEY
  if (!key) return []
  try {
    const response = await fetch(AUTOCOMPLETE_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Goog-Api-Key': key },
      body: JSON.stringify({ input: text, includedRegionCodes: ['ke'], languageCode: 'en' }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    })
    if (!response.ok) throw new Error(`Places answered ${response.status}`)
    const { suggestions = [] } = await response.json()
    return suggestions
      .filter((item) => item.placePrediction)
      .slice(0, MAX_SUGGESTIONS)
      .map(toSuggestion)
  } catch (error) {
    logger.warn('places_autocomplete_failed', { message: error.message })
    return []
  }
}

const notFound = () =>
  new AppError('NOT_FOUND', {
    message: 'We could not find that place on the map. Try another, or paste its address.',
  })

/** Where one suggested place is, as { latitude, longitude }. Only the point is asked for, which is all that is used. */
export async function findPlacePoint(placeId) {
  const key = process.env.GOOGLE_PLACES_API_KEY
  if (!key) throw notFound()
  try {
    const response = await fetch(`${DETAILS_URL}/${encodeURIComponent(placeId)}`, {
      headers: { 'X-Goog-Api-Key': key, 'X-Goog-FieldMask': 'location' },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    })
    if (!response.ok) throw new Error(`Places answered ${response.status}`)
    const { location } = await response.json()
    if (!location) throw new Error('Places sent no location')
    return { latitude: location.latitude, longitude: location.longitude }
  } catch (error) {
    logger.warn('place_details_failed', { message: error.message })
    throw notFound()
  }
}
