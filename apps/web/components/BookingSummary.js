import { MessageCircle } from '@/components/icons'
import Assurances from '@/components/Assurances'
import Button from '@/components/Button'
import CarCover from '@/components/CarCover'
import CarHeading from '@/components/CarHeading'
import CarRules from '@/components/CarRules'
import PriceLines from '@/components/PriceLines'
import { copy } from '@/copy/en'
import { carFactList, carName } from '@/lib/car-facts'
import { withParams } from '@/lib/query'
import { carriedChoices, wantsChauffeur } from '@/lib/stay-query'

const text = copy.booking.confirm
const PANEL = 'rounded-panel border border-separator bg-surface'

function CarFacts({ car }) {
  const facts = carFactList(car)
  if (!facts.length) return null
  return (
    <ul className="flex flex-wrap gap-2">
      {facts.map((fact) => (
        <li key={fact.key} className="rounded-pill bg-fill px-3 py-1 text-footnote">
          {fact.value}
        </li>
      ))}
    </ul>
  )
}

// What happens after the button, so nobody has to wonder.
function NextSteps({ steps }) {
  return (
    <section className={`${PANEL} flex flex-col gap-3 p-5`}>
      <h2 className="text-headline">{text.nextTitle}</h2>
      <ol className="flex flex-col gap-3">
        {steps.map((step, index) => (
          <li key={step} className="flex gap-3 text-callout">
            <span className="num flex size-6 shrink-0 items-center justify-center rounded-pill bg-accent-subtle text-footnote font-bold text-primary">
              {index + 1}
            </span>
            {step}
          </li>
        ))}
      </ol>
    </section>
  )
}

/** Everything about what is being booked, kept beside the form: the car, its company, the price, and what follows. */
export default function BookingSummary({ car, query }) {
  const name = [carName(car, car.class?.name), car.year].filter(Boolean).join(' · ')
  const isRequest = car.booking_mode === 'request'
  return (
    <aside className="flex flex-col gap-4">
      <div className={`${PANEL} p-4`}>
        <CarCover
          car={car}
          name={name}
          sizes="(min-width: 1024px) 384px, 100vw"
          className="aspect-[16/9] overflow-hidden rounded-card"
        />
        <div className="flex flex-col gap-4 pt-4">
          <CarHeading car={car} />
          <CarFacts car={car} />
          {car.description && <p className="text-callout text-label-2">{car.description}</p>}
          <PriceLines car={car} hasChauffeur={wantsChauffeur(query)} />
          <Button
            href={withParams('/account/messages/new', { car: car.id, ...carriedChoices(query) })}
            variant="tonal"
            isFullWidth
          >
            <MessageCircle size={18} aria-hidden="true" />
            {text.ask(car.operator_name)}
          </Button>
          <Assurances />
        </div>
      </div>
      <CarRules title={copy.policies.before} rules={car.rules} />
      <NextSteps steps={isRequest ? text.requestSteps : text.steps} />
    </aside>
  )
}
