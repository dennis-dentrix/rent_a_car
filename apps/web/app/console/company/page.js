import { missingCompanyDetails } from '@fika/shared'
import AdminPage from '@/components/AdminPage'
import Alert from '@/components/Alert'
import CompanyPin from '@/components/CompanyPin'
import CompanySignature from '@/components/CompanySignature'
import HandoverSwitches from '@/components/HandoverSwitches'
import LogoForm from '@/components/LogoForm'
import Panel from '@/components/Panel'
import ResourceForm from '@/components/ResourceForm'
import { copy } from '@/copy/en'
import { CONSOLE_RESOURCES } from '@/lib/console-resources'
import { avatarUrl } from '@/lib/avatar'
import { consoleGet, isCompanyOwner, requireOperator } from '@/lib/console'

const text = copy.operatorConsole.resources.company
// Only the owner changes these; the database refuses anyone else.
const OWNER_FIELDS = ['business_name', 'registration_number', 'kra_pin']
const fieldsFor = (isOwner) =>
  CONSOLE_RESOURCES.company.fields.filter(({ name }) => isOwner || !OWNER_FIELDS.includes(name))

export const metadata = { title: text.title }

export default async function ConsoleCompanyPage() {
  const { token, profile } = await requireOperator()
  const isOwner = isCompanyOwner(profile)
  const { data, error } = await consoleGet('/operator/company', token)
  return (
    <AdminPage title={text.title} subtitle={text.subtitle} isNarrow hasError={Boolean(error)}>
      {data && missingCompanyDetails(data).length > 0 && (
        <Alert tone="warning" title={text.missing(missingCompanyDetails(data).join(', '))} />
      )}
      {data && <LogoForm name={data.business_name} src={avatarUrl(data.logo_path)} />}
      {data && <CompanyPin company={data} />}
      {data && <HandoverSwitches company={data} />}
      {data && <CompanySignature token={token} canSign={isOwner} />}
      {data && (
        <Panel>
          <ResourceForm
            resource="company"
            scope="console"
            fields={fieldsFor(isOwner)}
            labels={text.fields}
            row={data}
            refs={{}}
          />
        </Panel>
      )}
    </AdminPage>
  )
}
