import { notFound } from 'next/navigation'
import { TrackEvent } from '@/components/AnalyticsProvider'
import Breadcrumbs from '@/components/Breadcrumbs'
import CarBookingCard from '@/components/CarBookingCard'
import CarGallery from '@/components/CarGallery'
import CarSpecs from '@/components/CarSpecs'
import JsonLd from '@/components/JsonLd'
import LoadError from '@/components/LoadError'
import CarStickyBook from '@/components/CarStickyBook'
import CompanyMap from '@/components/CompanyMap'
import CarReviews from '@/components/CarReviews'
import CarRules from '@/components/CarRules'
import { copy } from '@/copy/en'
import { carName } from '@/lib/car-facts'
import { getCarReviews, getVehicle } from '@/lib/catalogue'
import { carPath } from '@/lib/live-cars'
import { mediaUrl } from '@/lib/media'
import { pageMetadata } from '@/lib/seo'
import { currentQuery, stayRequest } from '@/lib/stay-query'
import { breadcrumbJsonLd, productJsonLd } from '@/lib/structured-data'

const text = copy.liveCars.page

const fullName = (car) => [carName(car, car.class?.name), car.year].filter(Boolean).join(' · ')

export async function generateMetadata({ params }) {
  const { carId } = await params
  const { data: car } = await getVehicle(carId)
  if (!car?.class) return { robots: { index: false } }
  const name = fullName(car)
  return pageMetadata({
    title: text.title(name, car.operator_name),
    description: text.description(name, car.operator_name),
    path: carPath(car),
    image: sharePhoto(car),
  })
}

// The car's own cover when it has one; otherwise the brand picture (left out, so the default applies).
function sharePhoto(car) {
  const url = mediaUrl(car.photo_paths[0], process.env.NEXT_PUBLIC_MEDIA_BASE_URL)
  return url ? { url } : undefined
}

const trailFor = (car) => [
  { name: copy.cars.crumbs.home, path: '/' },
  { name: copy.cars.title, path: '/cars' },
  { name: car.class.name, path: `/cars/${car.class.slug}` },
  { name: fullName(car), path: carPath(car) },
]

// What search engines and the funnel figures are told about this car.
function CarSignals({ car }) {
  const name = fullName(car)
  return (
    <>
      <TrackEvent
        key={car.id}
        name="vehicle_viewed"
        properties={{ vehicle_id: car.id, class_id: car.class.id }}
      />
      <JsonLd data={breadcrumbJsonLd(trailFor(car))} />
      <JsonLd
        data={productJsonLd({
          name,
          description: car.description || text.description(name, car.operator_name),
          path: carPath(car),
          priceKes: car.daily_rate_kes ?? null,
          rating: car.rating,
        })}
      />
    </>
  )
}

export default async function CarPage({ params, searchParams }) {
  const { slug, carId } = await params
  const query = currentQuery(await searchParams, new Date())
  const [{ data: car, error }, reviews] = await Promise.all([
    getVehicle(carId, stayRequest(query)),
    getCarReviews(carId),
  ])
  if (error === 'NOT_FOUND' || error === 'VALIDATION_FAILED') notFound()
  if (error) return <LoadError text={text} href={`/cars/${slug}/${carId}`} />
  // A car has one address, under its own type.
  if (car.class?.slug !== slug) notFound()
  const name = fullName(car)
  return (
    <div className="flex flex-col gap-6">
      <CarSignals car={car} />
      <Breadcrumbs trail={trailFor(car)} />
      {/* On a phone the price comes right after the photos; on a wide screen it sits beside everything. */}
      <div className="grid gap-8 lg:grid-cols-[1.6fr_1fr] lg:grid-rows-[auto_1fr]">
        <div className="flex min-w-0 flex-col gap-4">
          <CarGallery paths={car.photo_paths} name={name} />
          <h1 className="text-display md:text-display-lg">{name}</h1>
        </div>
        <div className="lg:col-start-2 lg:row-span-2 lg:row-start-1">
          <CarBookingCard car={car} query={query} />
        </div>
        <div className="flex min-w-0 flex-col gap-8">
          <CarSpecs car={car} />
          <CarRules titleAs="h2" title={copy.policies.before} rules={car.rules} />
          {car.pin && <CompanyMap pin={car.pin} name={car.operator_name} />}
          {car.rating && <CarReviews reviews={reviews.data ?? []} />}
        </div>
      </div>
      <CarStickyBook car={car} query={query} />
    </div>
  )
}
