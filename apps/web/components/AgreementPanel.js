import AgreementLinks from '@/components/AgreementLinks'
import Alert from '@/components/Alert'
import Panel from '@/components/Panel'
import { copy } from '@/copy/en'
import { momentText } from '@/lib/admin-format'
import { consoleGet } from '@/lib/console'

const text = copy.agreementFile

function Signed({ bookingId, signed }) {
  const when = momentText(signed.signed_at)
  return (
    <div className="flex flex-col gap-3">
      <p className="text-headline">
        {signed.is_online ? text.signedOnline(signed.signed_name, when) : text.signedOnPaper(when)}
      </p>
      <p className="text-footnote text-label-2">
        {signed.has_identity ? text.withIdentity : text.withoutIdentity}
      </p>
      <AgreementLinks bookingId={bookingId} of="company" />
      {signed.company_signed_by && (
        <p className="text-footnote text-label-2">{text.companyOnIt(signed.company_signed_by)}</p>
      )}
    </div>
  )
}

/** Whether the renter has signed the rental agreement, and the company's copy of it. */
export default async function AgreementPanel({ bookingId, token }) {
  const { data, error } = await consoleGet(`/operator/bookings/${bookingId}/agreement`, token)
  return (
    <Panel isCollapsible isDone={Boolean(data)} title={text.title}>
      {error && <Alert tone="error" title={copy.admin.loadError} />}
      {!error && data && <Signed bookingId={bookingId} signed={data} />}
      {!error && !data && <p className="text-body text-label-2">{text.notSigned}</p>}
    </Panel>
  )
}
