import Button from '@/components/Button'
import { copy } from '@/copy/en'
import { getVehicle } from '@/lib/catalogue'
import { carPath } from '@/lib/live-cars'

/** The way back to the car of a finished booking, while it is still listed. */
export default async function BookAgain({ carId }) {
  const { data: car } = await getVehicle(carId)
  const path = car && carPath(car)
  if (!path) return null
  return (
    <Button href={path} isFullWidth>
      {copy.trip.again}
    </Button>
  )
}
