import ApprovedBy from '@/components/ApprovedBy'
import Price from '@/components/Price'
import Rating from '@/components/Rating'
import { copy } from '@/copy/en'
import { carTitle } from '@/lib/car-facts'

/** A car's maker, model, and daily price, over who rents it out. `action` sits at the end of the maker's line. */
export default function CarHeading({ car, action }) {
  return (
    <header className="flex flex-col gap-1">
      <div className="flex items-center justify-between gap-3">
        <p className="text-callout uppercase text-label-3">{car.make}</p>
        {action}
      </div>
      <div className="flex items-end justify-between gap-3">
        <h2 className="text-title-2">{carTitle(car)}</h2>
        {car.daily_rate_kes > 0 && (
          <p className="shrink-0 text-title-2">
            <Price kes={car.daily_rate_kes} className="align-baseline" />{' '}
            <span className="text-footnote font-normal text-label-3">{copy.liveCars.perDay}</span>
          </p>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <ApprovedBy name={car.operator_name} />
        <Rating rating={car.rating} />
      </div>
    </header>
  )
}
