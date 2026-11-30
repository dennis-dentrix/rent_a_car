import BookingThumb from '@/components/BookingThumb'
import Price from '@/components/Price'
import { copy } from '@/copy/en'
import { bookingLink } from '@/lib/booking-link'
import { carName } from '@/lib/car-facts'
import { getVehicle } from '@/lib/catalogue'
import { currentQuery, readStay, stayRequest } from '@/lib/stay-query'
import { formatStayRange } from '@/lib/stay-range'

const text = copy.booking.reminder

/** The car, dates, and total waiting behind a sign-in. Nothing is shown when `next` does not lead to a booking. */
export default async function TripReminder({ next }) {
  const link = bookingLink(next)
  if (!link) return null
  const query = currentQuery(link.query, new Date())
  const { data: car } = await getVehicle(link.carId, stayRequest(query))
  if (!car) return null
  return (
    <section
      aria-label={text.title}
      className="mb-5 flex items-center gap-3 rounded-panel border border-separator bg-surface p-3"
    >
      <BookingThumb booking={{ car }} sizes="96px" className="h-16 w-24 shrink-0 rounded-control" />
      <div className="min-w-0">
        <p className="text-footnote text-label-2">{text.title}</p>
        <p className="truncate text-headline">{carName(car, car.class?.name)}</p>
        <p className="num flex flex-wrap gap-x-2 text-footnote text-label-2">
          <span>{formatStayRange(readStay(query)) || text.noDates}</span>
          {car.total_kes !== undefined && <Price kes={car.total_kes} className="font-semibold" />}
        </p>
      </div>
    </section>
  )
}
