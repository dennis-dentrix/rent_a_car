import { formatFullDate } from '@fika/shared'
import { AdminCardPage } from '@/components/AdminCardList'
import AdminDecision from '@/components/AdminDecision'
import { reviewOperatorAction } from '@/app/admin/operators/actions'
import { copy } from '@/copy/en'
import { requireAdmin } from '@/lib/admin'
import { apiGet } from '@/lib/api'
import { Building2 } from '@/components/icons'

const text = copy.auth.adminOperators

export const metadata = { title: text.meta.title }

// The companies waiting for an admin's review, oldest last so the newest application is seen first.
export default async function OperatorsReviewPage() {
  const { token } = await requireAdmin()
  const { data, error } = await apiGet('/admin/operators', { query: { status: 'pending' }, token })
  return (
    <AdminCardPage text={text} icon={Building2} items={data} error={error} Card={CompanyCard} />
  )
}

function CompanyCard({ item: company }) {
  return (
    <li className="rounded-panel border border-separator bg-surface p-5 shadow-1">
      <h2 className="text-section">{company.business_name}</h2>
      <p className="text-cell text-label-2">
        {[company.email, company.phone].filter(Boolean).join(' · ')}
      </p>
      <p className="text-meta text-label-2">{text.appliedOn(formatFullDate(company.created_at))}</p>
      <AdminDecision
        action={reviewOperatorAction}
        id={company.id}
        answerName="to"
        noteName="reason"
        noteLabel={text.reasonLabel}
        answers={[
          { value: 'approved', label: text.approve, variant: 'primary' },
          { value: 'rejected', label: text.reject, variant: 'destructive' },
        ]}
      />
    </li>
  )
}
