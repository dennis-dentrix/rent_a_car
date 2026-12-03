import Alert from '@/components/Alert'
import InspectionReport from '@/components/InspectionReport'
import { copy } from '@/copy/en'
import { loadInspection } from '@/lib/console'
import { canCorrect } from '@/lib/inspections'

const text = copy.inspections

export const metadata = { title: text.title }

export default async function ConsoleInspectionPage({ params }) {
  const { id, data, error } = await loadInspection(params)
  if (error) return <Alert tone="error" title={copy.admin.loadError} />
  return (
    <InspectionReport
      report={data}
      side="console"
      backHref={`/console/bookings/${data.booking_id}`}
      backLabel={copy.operatorConsole.bookings.detail}
      editHref={canCorrect(data) ? `/console/inspections/${id}/edit` : undefined}
    />
  )
}
