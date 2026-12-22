import { signCompanyAgreementAction } from '@/app/console/actions'
import AgreementSignForm from '@/components/AgreementSignForm'
import Alert from '@/components/Alert'
import Clauses from '@/components/Clauses'
import Panel, { Fold } from '@/components/Panel'
import { copy } from '@/copy/en'
import { momentText } from '@/lib/admin-format'
import { consoleGet } from '@/lib/console'

const text = copy.agreementFile.company

/** The company reads the agreement wording and signs it once, for every agreement after. */
export default async function CompanySignature({ token, canSign }) {
  const { data, error } = await consoleGet('/operator/company/signature', token)
  if (error) return <Alert tone="error" title={copy.admin.loadError} />
  const { signature, clauses, version } = data
  return (
    <Panel isCollapsible isDone={Boolean(signature)} title={text.title}>
      <div className="flex flex-col gap-3">
        <p className="text-body text-label-2">
          {signature
            ? text.signed(signature.signed_name, momentText(signature.signed_at))
            : text.intro}
        </p>
        {!signature && !canSign && <p className="text-body text-label-2">{text.ownerSigns}</p>}
        <Fold title={text.read}>
          <Clauses clauses={clauses} />
        </Fold>
        {!signature && canSign && (
          <AgreementSignForm
            action={signCompanyAgreementAction}
            extra={{ terms_version: version }}
            labels={text.form}
          />
        )}
      </div>
    </Panel>
  )
}
