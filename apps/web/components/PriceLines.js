import Price from '@/components/Price'
import { copy } from '@/copy/en'

const text = copy.booking.stay

function Line({ label, children }) {
  return (
    <div className="flex items-baseline justify-between gap-3">
      <dt className="text-callout text-label-2">{label}</dt>
      <dd className="num text-right text-callout">{children}</dd>
    </div>
  )
}

// What the total is made of, in the server's own figures; nothing is added up here.
function Parts({ car, hasChauffeur }) {
  const isForDates = car.total_kes !== undefined
  const driver = (hasChauffeur || car.chauffeur_option === 'chauffeur') && car.chauffeur_daily_kes
  return (
    <>
      <Line label={isForDates ? text.car : text.rate}>
        {isForDates && `${text.times(car.days)} `}
        <Price kes={car.daily_rate_kes} className="align-baseline" />
      </Line>
      {driver > 0 && (
        <Line label={text.withDriver}>
          {isForDates && `${text.times(car.days)} `}
          <Price kes={driver} className="align-baseline" />
        </Line>
      )}
    </>
  )
}

// Held on top of the price, so it sits below the total and says when it is paid and returned.
function Deposit({ kes }) {
  if (!kes) return null
  return (
    <div className="rounded-card bg-bg-grouped px-3 py-2">
      <dl>
        <Line label={text.securityDeposit}>
          <Price kes={kes} className="align-baseline" />
        </Line>
      </dl>
      <p className="text-footnote text-label-2">{text.securityDepositNote}</p>
    </div>
  )
}

/** The price of the hire: what makes it up, then the total the server worked out for the chosen dates. */
export default function PriceLines({ car, hasChauffeur }) {
  // The website and the API are deployed separately: a price the API does not send yet is left out.
  if (!car.daily_rate_kes) return null
  return (
    <div className="flex flex-col gap-3">
      <dl className="flex flex-col gap-3">
        <Parts car={car} hasChauffeur={hasChauffeur} />
        <div className="flex items-baseline justify-between gap-3 border-t border-separator pt-3">
          <dt className="text-headline">{text.totalPrice}</dt>
          <dd className="text-right">
            {car.total_kes === undefined ? (
              <span className="text-callout text-label-3">{text.totalLater}</span>
            ) : (
              <Price kes={car.total_kes} className="text-title-2" />
            )}
          </dd>
        </div>
      </dl>
      <Deposit kes={car.security_deposit_kes} />
    </div>
  )
}
