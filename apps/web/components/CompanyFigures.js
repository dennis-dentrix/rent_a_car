import { formatMoney } from '@fika/shared'
import StatTiles from '@/components/StatTiles'
import { copy } from '@/copy/en'

const text = copy.adminCompanies.record

/** One company's fleet, hires, rating, and cancellations. */
export default function CompanyFigures({ company }) {
  const items = [
    {
      label: text.activeCars,
      value: company.cars_active,
      note: text.carsNote(company.cars_total),
    },
    {
      label: text.openBookings,
      value: company.bookings_open,
      note: text.bookingsNote(company.bookings_total),
    },
    {
      label: text.completed,
      value: company.hires_completed,
      note: text.completedNote(formatMoney(Number(company.completed_kes))),
    },
    {
      label: text.rating,
      value: company.rating_average ?? text.noRating,
      note: text.ratingNote(company.rating_count),
    },
    {
      label: text.cancellations,
      value: company.company_cancellations,
      note: text.cancellationsNote(company.no_shows),
      tone: company.company_cancellations > 0 ? 'warm' : 'plain',
    },
  ]
  return <StatTiles title={text.figures} items={items} />
}
