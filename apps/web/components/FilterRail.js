import Link from 'next/link'
import AskButton from '@/components/AskButton'
import FilterForm from '@/components/FilterForm'
import FilterSheet from '@/components/FilterSheet'
import { copy } from '@/copy/en'
import { cx } from '@/lib/cx'
import { withParams } from '@/lib/query'

const text = copy.liveCars.filters

const RESET = 'text-footnote font-semibold text-primary'

// Reset keeps the search (place and dates) and clears the narrowing.
const cleared = ({ start, end, startTime, endTime, pickup }) =>
  withParams('/cars', { start, end, startTime, endTime, pickup })

/** The filter rail: beside the results on a wide screen, in a bottom sheet on a phone. */
export default function FilterRail({ facets, params: { cursor, ...params } }) {
  return (
    <aside aria-label={text.title} className="flex flex-col gap-4">
      <FilterSheet>
        <FilterForm key={JSON.stringify(params)} facets={facets} params={params} />
        <Link
          href={cleared(params)}
          className={cx(RESET, 'inline-flex min-h-touch items-center px-4')}
        >
          {text.reset}
        </Link>
      </FilterSheet>
      <div className="hidden overflow-hidden rounded-panel border border-separator bg-surface lg:block">
        <div className="flex items-center justify-between px-4 pt-4">
          <h2 className="flex items-center gap-2 text-headline">{text.by}</h2>
          <Link href={cleared(params)} className={RESET}>
            {text.reset}
          </Link>
        </div>
        <FilterForm key={JSON.stringify(params)} facets={facets} params={params} />
      </div>
      <div className="hidden rounded-panel bg-bg-grouped p-5 lg:block">
        <h2 className="text-headline">{text.helpTitle}</h2>
        <p className="mt-1 text-footnote text-label-2">{text.helpText}</p>
        <AskButton variant="tonal" className="mt-3">
          {text.helpAction}
        </AskButton>
      </div>
    </aside>
  )
}
