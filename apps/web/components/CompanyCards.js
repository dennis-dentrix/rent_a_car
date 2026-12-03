import Link from 'next/link'
import { ArrowRight } from '@/components/icons'
import CompanyLogo from '@/components/CompanyLogo'
import { copy } from '@/copy/en'
import { companyPath } from '@/lib/companies'

const text = copy.companies

/** The approved companies, each a link to its page. `titleAs` is the heading level of a name. */
export default function CompanyCards({ companies, titleAs: Title = 'h2' }) {
  return (
    <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {companies.map((company) => (
        <li key={company.id}>
          <Link
            href={companyPath(company.slug)}
            aria-label={text.open(company.business_name)}
            className="flex h-full items-center gap-4 rounded-panel border border-separator bg-surface p-5 transition-shadow duration-standard hover:shadow-2"
          >
            <CompanyLogo name={company.business_name} path={company.logo_path} size={48} />
            <span className="min-w-0 flex-1">
              <Title className="text-headline">{company.business_name}</Title>
              <span className="block text-callout text-label-2">
                {text.cars(company.car_count)}
              </span>
            </span>
            <ArrowRight size={18} className="shrink-0 text-primary" aria-hidden="true" />
          </Link>
        </li>
      ))}
    </ul>
  )
}
