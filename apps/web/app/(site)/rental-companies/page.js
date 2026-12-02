import CompanyCards from '@/components/CompanyCards'
import IndexPage from '@/components/IndexPage'
import { copy } from '@/copy/en'
import { getCompanies } from '@/lib/companies'
import { pageMetadata } from '@/lib/seo'

const text = copy.companies

export const metadata = pageMetadata({ ...text.meta, path: text.path })

export default async function CompaniesPage() {
  const companies = (await getCompanies()).data ?? []
  return (
    <IndexPage text={text}>
      {companies.length > 0 ? (
        <CompanyCards companies={companies} />
      ) : (
        <p className="text-body text-label-2">{text.empty}</p>
      )}
    </IndexPage>
  )
}
