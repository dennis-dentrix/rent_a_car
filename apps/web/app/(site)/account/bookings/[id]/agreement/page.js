import BackLink from '@/components/BackLink'
import { notFound } from 'next/navigation'
import AgreementLinks from '@/components/AgreementLinks'
import { signAgreementAction } from '@/app/(site)/account/actions'
import AgreementSignForm from '@/components/AgreementSignForm'
import Clauses from '@/components/Clauses'
import Alert from '@/components/Alert'
import LargeTitle from '@/components/LargeTitle'
import { copy } from '@/copy/en'
import { momentText } from '@/lib/admin-format'
import { apiGet } from '@/lib/api'
import { requireRole } from '@/lib/auth/session'

const text = copy.trip.agreement

export const metadata = { title: text.title, robots: { index: false, follow: false } }

function Signatures({ signature, company }) {
  const companyLine =
    company && text.companySigned(company.signed_name, momentText(company.signed_at))
  if (!signature) return companyLine ? <Alert title={companyLine} /> : null
  return (
    <Alert tone="success" title={text.signed(signature.signed_name)}>
      {companyLine}
    </Alert>
  )
}

export default async function AgreementPage({ params }) {
  const { id } = await params
  const { token, profile } = await requireRole(null, `/account/bookings/${id}/agreement`)
  const path = `/bookings/${encodeURIComponent(id)}/agreement`
  const { data, error } = await apiGet(path, { token })
  if (error === 'NOT_FOUND') notFound()
  if (error) return <Alert tone="error" title={copy.admin.loadError} />
  return (
    <div className="mx-auto flex max-w-xl flex-col gap-6">
      <BackLink href={`/account/bookings/${id}`}>← {text.back}</BackLink>
      <LargeTitle subtitle={data.reference}>{text.title}</LargeTitle>
      <AgreementLinks bookingId={id} of="renter" />
      <Clauses clauses={data.clauses} />
      <Signatures signature={data.signature} company={data.company_signature} />
      {data.can_sign && (
        <AgreementSignForm
          action={signAgreementAction.bind(null, id)}
          extra={{ terms_sha256: data.terms_sha256 }}
          labels={text.form}
          name={profile.full_name}
        />
      )}
    </div>
  )
}
