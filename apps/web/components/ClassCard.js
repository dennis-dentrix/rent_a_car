import Link from 'next/link'
import { Check, Users } from '@/components/icons'
import CarPhoto from '@/components/CarPhoto'
import ListingCard from '@/components/ListingCard'
import NoPhoto from '@/components/NoPhoto'
import StatusPill from '@/components/StatusPill'
import { copy } from '@/copy/en'
import { classPhoto } from '@/lib/photos'

const CARD_SIZES = '(min-width: 1024px) 25vw, (min-width: 768px) 50vw, 80vw'
const TAGS_SHOWN = 2

function Availability({ count }) {
  if (count === undefined) return null
  return count > 0 ? (
    <StatusPill tone="success">{copy.cars.available(count)}</StatusPill>
  ) : (
    <StatusPill tone="warning">{copy.cars.notAvailable}</StatusPill>
  )
}

function Picture({ item }) {
  const photo = classPhoto(item)
  if (photo) return <CarPhoto src={photo} alt={item.name} sizes={CARD_SIZES} />
  return (
    <div className="flex h-full items-center justify-center">
      <NoPhoto />
    </div>
  )
}

const factsFor = (item) => [
  { key: 'seats', icon: Users, value: item.seats, label: copy.carFacts.labels.seats },
  ...(item.best_for ?? [])
    .slice(0, TAGS_SHOWN)
    .map((tag) => ({ key: tag, icon: Check, value: tag })),
]

/** One car type, on the card every listing uses. With `href` the whole card is one link. */
export default function ClassCard({ item, href }) {
  return (
    <ListingCard
      badges={<Availability count={item.available_count} />}
      picture={<Picture item={item} />}
      eyebrow={copy.cars.from}
      title={item.name}
      price={item.price_per_day_kes}
      facts={factsFor(item)}
    >
      {href && (
        <Link href={href} aria-label={item.name} className="absolute inset-0 rounded-panel" />
      )}
    </ListingCard>
  )
}
