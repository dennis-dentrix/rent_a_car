import { copy } from '@/copy/en'

// A company's pinned location: reading what was pasted, and how far it is. No map service is asked.

const NUMBER = '(-?\\d{1,3}(?:\\.\\d+)?)'
// The forms a point takes in a Google Maps address, most exact first, then two numbers on their own.
const FORMS = [
  new RegExp(`!3d${NUMBER}!4d${NUMBER}`),
  new RegExp(`[?&](?:q|query)=${NUMBER},\\s*${NUMBER}`),
  new RegExp(`@${NUMBER},${NUMBER}`),
  new RegExp(`^${NUMBER}\\s*,\\s*${NUMBER}$`),
]

const isOnGlobe = ({ latitude, longitude }) =>
  Math.abs(latitude) <= 90 && Math.abs(longitude) <= 180

/** { latitude, longitude } from coordinates or a full Google Maps address, or null. Short links hold no point. */
export function parsePin(typed) {
  const found = FORMS.map((form) => form.exec(String(typed ?? '').trim())).find(Boolean)
  if (!found) return null
  const pin = { latitude: Number(found[1]), longitude: Number(found[2]) }
  return isOnGlobe(pin) ? pin : null
}

const EARTH_KM = 6371
const radians = (degrees) => (degrees * Math.PI) / 180

/** The straight-line distance between two points, in kilometres. */
export function distanceKm(from, to) {
  const north = radians(to.latitude - from.latitude)
  const east = radians(to.longitude - from.longitude)
  const arc =
    Math.sin(north / 2) ** 2 +
    Math.cos(radians(from.latitude)) * Math.cos(radians(to.latitude)) * Math.sin(east / 2) ** 2
  return 2 * EARTH_KM * Math.asin(Math.sqrt(arc))
}

/** "120 m away", "3.5 km away", or "143 km away". */
export function distanceText(km) {
  const text = copy.location
  if (km < 1) return text.metres(Math.round(km * 100) * 10)
  return text.kilometres(km < 100 ? km.toFixed(1) : String(Math.round(km)))
}

/** The address that opens a point in Google Maps. */
export const mapsLink = ({ latitude, longitude }) =>
  `https://www.google.com/maps/search/?api=1&query=${latitude},${longitude}`
