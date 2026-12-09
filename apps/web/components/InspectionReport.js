import BackLink from '@/components/BackLink'
import AdminPage from '@/components/AdminPage'
import Button from '@/components/Button'
import ReportBody from '@/components/ReportBody'
import ReportSignatures from '@/components/ReportSignatures'
import { copy } from '@/copy/en'

const text = copy.inspections

/**
 * A whole report page, the same for the company and the renter apart from who may sign. `editHref` is given to
 * whoever may correct the report while it is not yet sealed.
 */
export default function InspectionReport({ report, side, backHref, backLabel, editHref }) {
  return (
    <AdminPage eyebrow={report.reference} title={text.reportTitle[report.type]}>
      <BackLink href={backHref}>← {backLabel}</BackLink>
      <ReportBody report={report} />
      {editHref && (
        <Button href={editHref} variant="tonal" size="compact" className="self-start">
          {text.report.edit}
        </Button>
      )}
      <ReportSignatures report={report} side={side} />
    </AdminPage>
  )
}
