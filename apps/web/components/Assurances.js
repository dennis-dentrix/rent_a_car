import { ShieldCheck } from '@/components/icons'
import { copy } from '@/copy/en'

/** What a renter can count on, said beside the price wherever a car is booked. */
export default function Assurances() {
  return (
    <ul className="flex flex-col gap-2 border-t border-separator pt-4">
      {copy.liveCars.page.assurances.map((line) => (
        <li key={line} className="flex items-center gap-2 text-footnote text-label-2">
          <ShieldCheck size={16} className="shrink-0 text-primary" aria-hidden="true" />
          {line}
        </li>
      ))}
    </ul>
  )
}
