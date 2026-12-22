import { redirect } from 'next/navigation'
import AdminPage from '@/components/AdminPage'
import Alert from '@/components/Alert'
import BackLink from '@/components/BackLink'
import InspectionForm from '@/components/InspectionForm'
import { copy } from '@/copy/en'
import { loadInspection } from '@/lib/console'
import { canCorrect } from '@/lib/inspections'

const text = copy.inspections

export const metadata = { title: text.title }

export default async function EditInspectionPage({ params }) {
  const { id, data, error } = await loadInspection(params)
  if (error) return <Alert tone="error" title={copy.admin.loadError} />
  const report = `/console/inspections/${id}`
  if (!canCorrect(data)) redirect(report)
  return (
    <AdminPage
      eyebrow={data.reference}
      title={text.report.editTitle[data.type]}
      subtitle={text.form.editSubtitle}
      isNarrow
    >
      <BackLink href={report}>← {text.reportTitle[data.type]}</BackLink>
      {data.signatures.length > 0 && <Alert tone="warning" title={text.form.signAgain} />}
      <InspectionForm bookingId={data.booking_id} type={data.type} report={data} />
    </AdminPage>
  )
}
