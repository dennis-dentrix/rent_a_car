import { HANDOVER_TYPES } from '@fika/shared'
import Link from 'next/link'
import Button from '@/components/Button'
import Panel from '@/components/Panel'
import PanelList from '@/components/PanelList'
import { copy } from '@/copy/en'
import { momentText } from '@/lib/admin-format'
import { consoleGet } from '@/lib/console'
import { areReportsComplete } from '@/lib/hire'
import { ClipboardCheck } from '@/components/icons'

const text = copy.inspections.forBooking

// Each report is recorded once; after that its button says so and can no longer be pressed.
function RecordButton({ bookingId, type, isRecorded }) {
  const look = { variant: type === 'pickup' ? 'primary' : 'tonal', size: 'compact' }
  if (isRecorded) {
    return (
      <Button {...look} variant="tonal" disabled>
        {text.recorded[type]}
      </Button>
    )
  }
  return (
    <Button {...look} href={`/console/bookings/${bookingId}/inspection?type=${type}`}>
      {text.record[type]}
    </Button>
  )
}

/** A booking's reports, and the buttons to record the ones still missing. */
export default async function BookingInspections({ bookingId, token }) {
  const { data, error } = await consoleGet(`/operator/bookings/${bookingId}/inspections`, token)
  const reports = data ?? []
  return (
    <Panel isCollapsible isDone={areReportsComplete(reports)} title={text.title} hint={text.hint}>
      <PanelList
        error={error}
        isEmpty={reports.length === 0}
        empty={text.none}
        icon={ClipboardCheck}
      >
        {reports.map((report) => (
          <li key={report.id} className="flex items-center justify-between gap-3 py-2">
            <span>
              {copy.inspections.reportTitle[report.type]} · {momentText(report.recorded_at)}
            </span>
            <Link
              href={`/console/inspections/${report.id}`}
              className="whitespace-nowrap font-semibold text-primary"
            >
              {text.open}
            </Link>
          </li>
        ))}
      </PanelList>
      <div className="mt-4 flex flex-wrap gap-3">
        {HANDOVER_TYPES.map((type) => (
          <RecordButton
            key={type}
            bookingId={bookingId}
            type={type}
            isRecorded={reports.some((report) => report.type === type)}
          />
        ))}
      </div>
    </Panel>
  )
}
