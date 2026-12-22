'use client'

import { Navigation } from '@/components/icons'
import { distanceKm, distanceText } from '@/lib/pin'
import { usePosition } from '@/lib/use-position'

/** How far a car's company is, once the renter has asked for distances. */
export default function Distance({ pin }) {
  const { position } = usePosition()
  if (!position || !pin) return null
  return (
    <span className="num inline-flex items-center gap-1 text-footnote text-label-2">
      <Navigation size={14} className="text-primary" aria-hidden="true" />
      {distanceText(distanceKm(position, pin))}
    </span>
  )
}
