import Button from '@/components/Button'
import ComingSoon from '@/components/ComingSoon'
import CompanyCards from '@/components/CompanyCards'
import IndexPage from '@/components/IndexPage'
import LoadError from '@/components/LoadError'
import { Building2 } from '@/components/icons'
import { copy } from '@/copy/en'
import { getCompanies } from '@/lib/companies'
import { pageMetadata } from '@/lib/seo'

const text = copy.companies

export const metadata = pageMetadata({ ...text.meta, path: text.path })

// A list that failed to load is not an empty one, so it never says companies are still joining.
function Companies({ companies }) {
  if (!companies) return <LoadError text={text.loadFailed} href={text.path} />
  if (companies.length > 0) return <CompanyCards companies={companies} />
  return (
    <ComingSoon text={text.soon} icon={Building2}>
      <Button href="/operators">{text.soon.list}</Button>
    </ComingSoon>
  )
}

export default async function CompaniesPage() {
  const { data, error } = await getCompanies()
  return (
    <IndexPage text={text}>
      <Companies companies={error ? null : data} />
    </IndexPage>
  )
}
