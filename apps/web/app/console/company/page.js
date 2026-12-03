import { missingCompanyDetails } from '@carvo/shared'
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
import { consoleGet, requireOperator } from '@/lib/console'

const text = copy.operatorConsole.resources.company

export const metadata = { title: text.title }

export default async function ConsoleCompanyPage() {
  const { token } = await requireOperator()
  const { data, error } = await consoleGet('/operator/company', token)
  return (
    <AdminPage title={text.title} subtitle={text.subtitle} isNarrow hasError={Boolean(error)}>
      {data && missingCompanyDetails(data).length > 0 && (
        <Alert tone="warning" title={text.missing(missingCompanyDetails(data).join(', '))} />
      )}
      {data && <LogoForm name={data.business_name} src={avatarUrl(data.logo_path)} />}
      {data && <CompanyPin company={data} />}
      {data && <HandoverSwitches company={data} />}
      {data && <CompanySignature token={token} />}
      {data && (
        <Panel>
          <ResourceForm
            resource="company"
            scope="console"
            fields={CONSOLE_RESOURCES.company.fields}
            labels={text.fields}
            row={data}
            refs={{}}
          />
        </Panel>
      )}
    </AdminPage>
  )
}
