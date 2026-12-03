import { Phone } from '@/components/icons'
import Button from '@/components/Button'
import CarPhoto from '@/components/CarPhoto'
import { copy } from '@/copy/en'
import { carName, carTitle } from '@/lib/car-facts'
import { mediaUrl } from '@/lib/media'

const text = copy.trip

function Names({ car, company }) {
  const plate = car.registration && text.plate(car.registration)
  return (
    <div>
      <p className="text-callout uppercase text-label-3">{car.make}</p>
      <h2 className="text-title-2">{carTitle(car)}</h2>
      <p className="text-callout text-label-2">
        {[company?.name, plate].filter(Boolean).join(' · ')}
      </p>
    </div>
  )
}

/** The car of a trip and the company renting it out, with its phone once the hire is agreed. */
export default function TripCar({ car, company }) {
  if (!car) return null
  const photo = mediaUrl(car.photo_paths?.[0], process.env.NEXT_PUBLIC_MEDIA_BASE_URL)
  return (
    <section className="flex flex-col gap-3 rounded-panel border border-separator bg-surface p-4">
      {photo && (
        <div className="relative aspect-[16/9] overflow-hidden rounded-card bg-fill">
          <CarPhoto src={photo} alt={carName(car, '')} sizes="(min-width: 768px) 448px, 100vw" />
        </div>
      )}
      <Names car={car} company={company} />
      {company?.phone && (
        <Button href={`tel:${company.phone}`} variant="tonal" isFullWidth>
          <Phone size={18} aria-hidden="true" />
          {text.call(company.name)}
        </Button>
      )}
    </section>
  )
}
