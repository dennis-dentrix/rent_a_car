import { Check } from '@/components/icons'
import { copy } from '@/copy/en'

const text = copy.trip

/** What to have in hand on the day, so the handover is quick. */
export default function PickupChecklist() {
  return (
    <section className="flex flex-col gap-2">
      <h2 className="text-headline">{text.bringTitle}</h2>
      <ul className="flex flex-col gap-2 rounded-panel border border-separator bg-surface p-4">
        {text.bring.map((item) => (
          <li key={item} className="flex items-center gap-3 text-callout">
            <Check size={16} className="shrink-0 text-primary" aria-hidden="true" />
            {item}
          </li>
        ))}
      </ul>
    </section>
  )
}
