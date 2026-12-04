import { CANCEL_REASONS, formatShortDate } from '@fika/shared'
import DataTable from '@/components/DataTable'
import InsetList from '@/components/InsetList'
import Panel from '@/components/Panel'
import { copy } from '@/copy/en'
import { cancelledShare } from '@/lib/outcomes'
import { CalendarDays } from '@/components/icons'
import EmptyState from '@/components/EmptyState'

const text = copy.journey.outcomes
const own = text.company
const figure = (key, label) => ({ key, label, isEnd: true })

const COLUMNS = [
  { key: 'week', label: text.week, render: (row) => formatShortDate(row.week) },
  figure('confirmed', text.confirmed),
  figure('by_renter', own.byRenter),
  figure('by_company', own.byCompany),
  figure('late', own.late),
  figure('no_shows', text.noShows),
  { ...figure('rate', `${text.rate} %`), render: (row) => `${cancelledShare(row)}%` },
]

function Weeks({ weeks }) {
  if (!weeks.length) {
    return <EmptyState variant="inline" icon={CalendarDays} title={text.empty} />
  }
  return <DataTable columns={COLUMNS} rows={weeks} getRowId={(row) => row.week} />
}

// What renters said, and the requests they took back before an answer.
function Why({ reasons, withdrawn }) {
  if (!reasons.length && !withdrawn) return null
  const items = reasons.map(({ code, count }) => ({
    id: code,
    title: CANCEL_REASONS[code],
    detail: own.times(count),
  }))
  return (
    <div className="flex flex-col gap-2 border-t border-separator p-5">
      {items.length > 0 && (
        <>
          <h3 className="text-headline">{own.reasons}</h3>
          <InsetList items={items} />
        </>
      )}
      {withdrawn > 0 && <p className="text-cell text-label-2">{own.withdrawn(withdrawn)}</p>}
    </div>
  )
}

/** A company's cancellations and no-shows. `figures` is null when they could not be loaded. */
export default function CompanyOutcomes({ figures }) {
  return (
    <Panel title={text.title} hint={own.hint} isFlush>
      {figures ? (
        <>
          <Weeks weeks={figures.weeks} />
          <Why reasons={figures.reasons} withdrawn={figures.withdrawn} />
        </>
      ) : (
        <p className="px-5 py-6 text-cell text-label-2">{own.failed}</p>
      )}
    </Panel>
  )
}
