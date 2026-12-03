import Image from 'next/image'
import { formatFullDate } from '@carvo/shared'
import AdminCardList from '@/components/AdminCardList'
import AdminDecision from '@/components/AdminDecision'
import AdminPage from '@/components/AdminPage'
import { decidePictureReportAction } from '@/app/admin/picture-reports/actions'
import { copy } from '@/copy/en'
import { requireAdmin } from '@/lib/admin'
import { apiGet } from '@/lib/api'
import { mediaUrl } from '@/lib/media'

const text = copy.pictureReport.admin
const ANSWERS = [
  { value: 'keep', label: text.keep, variant: 'tonal' },
  { value: 'remove', label: text.remove, variant: 'destructive', confirm: text.confirm },
]

export const metadata = { title: text.title }

function ReportCard({ item: report }) {
  const src = mediaUrl(report.path, process.env.NEXT_PUBLIC_MEDIA_BASE_URL)
  return (
    <li className="rounded-panel border border-separator bg-surface p-5 shadow-1">
      {src && (
        <div className="relative mb-3 aspect-[4/3] max-w-sm overflow-hidden rounded-card bg-fill">
          <Image src={src} alt={text.alt} fill sizes="384px" className="object-contain" />
        </div>
      )}
      <h2 className="text-section">{copy.pictureReport.reasons[report.reason]}</h2>
      {report.details && <p className="text-cell">{report.details}</p>}
      <p className="text-meta text-label-2">{text.reportedOn(formatFullDate(report.created_at))}</p>
      <AdminDecision
        action={decidePictureReportAction}
        id={report.id}
        answerName="decision"
        answers={ANSWERS}
      />
    </li>
  )
}

export default async function PictureReportsPage() {
  const { token } = await requireAdmin()
  const { data, error } = await apiGet('/admin/picture-reports', { token })
  return (
    <AdminPage title={text.title} subtitle={text.subtitle} isNarrow>
      <AdminCardList items={data} error={error} emptyText={text.empty} Card={ReportCard} />
    </AdminPage>
  )
}
