'use client'

import { ChevronDown } from '@/components/icons'
import Spinner from '@/components/Spinner'
import { usePush } from '@/lib/use-push'
import { VEHICLE_SORTS } from '@carvo/shared'
import { copy } from '@/copy/en'
import { withParams } from '@/lib/query'

const text = copy.liveCars.sort

/** The order of the results, kept in the page's address. */
export default function SortSelect({ params: { cursor, ...params } }) {
  const [isSorting, push] = usePush()
  const change = (event) =>
    push(withParams('/cars', { ...params, sort: event.target.value }), { scroll: false })
  return (
    <label className="flex items-center gap-2 text-callout text-label-2" aria-busy={isSorting}>
      {isSorting && <Spinner />}
      {text.label}
      <span className="relative block">
        <select
          value={params.sort ?? VEHICLE_SORTS[0]}
          onChange={change}
          className="state-layer min-h-touch appearance-none rounded-control border border-transparent bg-fill py-0 pl-4 pr-10 text-input font-semibold text-label focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent md:text-callout"
        >
          {VEHICLE_SORTS.map((value) => (
            <option key={value} value={value}>
              {text[value]}
            </option>
          ))}
        </select>
        <ChevronDown
          size={18}
          className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-label-2"
          aria-hidden="true"
        />
      </span>
    </label>
  )
}
