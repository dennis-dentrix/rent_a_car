import { formatFullDate } from '@fika/shared'
import AdminPage from '@/components/AdminPage'
import Alert from '@/components/Alert'
import BackLink from '@/components/BackLink'
import Button from '@/components/Button'
import CompanyFigures from '@/components/CompanyFigures'
import CompanyPanels from '@/components/CompanyPanels'
import CompanyReview from '@/components/CompanyReview'
import CompanyStanding from '@/components/CompanyStanding'
import { copy } from '@/copy/en'
import { adminGet, orNotFound, requireAdmin } from '@/lib/admin'

const text = copy.adminCompanies

export const metadata = { title: text.meta.title }

// A company has a public page once it is approved and has a car to show.
const hasPublicPage = (company) => company.status === 'approved' && company.cars_active > 0

function Actions({ company }) {
  return (
    <>
      <CompanyStanding status={company.status} />
      {hasPublicPage(company) && (
        <Button
          href={`/rental-companies/${company.slug}`}
          variant="tonal"
          size="compact"
          isFullWidth={false}
        >
          {text.record.publicPage}
        </Button>
      )}
    </>
  )
}

function Notices({ company }) {
  const isWaiting = company.status === 'pending'
  return (
    <>
      {company.status_reason && (
        <Alert tone="warning" title={text.record.reason(company.status_reason)} />
      )}
      {isWaiting && company.missing_details.length > 0 && (
        <Alert tone="info" title={text.record.missingTitle}>
          {text.record.missing(company.missing_details)}
        </Alert>
      )}
    </>
  )
}

export default async function AdminCompanyPage({ params }) {
  const { id } = await params
  const { token } = await requireAdmin()
  const { data, error } = orNotFound(await adminGet(`/admin/operators/${id}`, token))
  if (error) return <Alert tone="error" title={copy.admin.loadError} />
  return (
    <div className="flex flex-col gap-2">
      <BackLink href="/admin/operators">{text.back}</BackLink>
      <AdminPage
        title={data.business_name}
        subtitle={text.record.joined(formatFullDate(data.created_at))}
        actions={<Actions company={data} />}
      >
        <Notices company={data} />
        <CompanyReview company={data} />
        <CompanyFigures company={data} />
        <CompanyPanels company={data} />
      </AdminPage>
    </div>
  )
}
