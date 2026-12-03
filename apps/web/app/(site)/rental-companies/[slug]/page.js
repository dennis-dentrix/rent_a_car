import { BadgeCheck } from '@/components/icons'
import { notFound } from 'next/navigation'
import Badge from '@/components/Badge'
import Breadcrumbs from '@/components/Breadcrumbs'
import Button from '@/components/Button'
import CarCard from '@/components/CarCard'
import CompanyLogo from '@/components/CompanyLogo'
import ReportPicture from '@/components/ReportPicture'
import CompanyMap from '@/components/CompanyMap'
import JsonLd from '@/components/JsonLd'
import LoadError from '@/components/LoadError'
import SectionHeading from '@/components/SectionHeading'
import { copy } from '@/copy/en'
import { avatarUrl } from '@/lib/avatar'
import { companyDescription, companyPath, companyPin, getCompany } from '@/lib/companies'
import { mediaUrl } from '@/lib/media'
import { pageMetadata } from '@/lib/seo'
import { breadcrumbJsonLd, companyJsonLd } from '@/lib/structured-data'

const text = copy.companies.page

// The first car's cover, so a shared link shows a real car; without one the brand picture applies.
const coverOf = (company) => {
  const path = company.cars.find((car) => car.photo_paths.length)?.photo_paths[0]
  return path ? mediaUrl(path, process.env.NEXT_PUBLIC_MEDIA_BASE_URL) : null
}

export async function generateMetadata({ params }) {
  const { slug } = await params
  const { data: company } = await getCompany(slug)
  if (!company) return { robots: { index: false } }
  const cover = coverOf(company)
  return pageMetadata({
    title: text.title(company.business_name),
    description: companyDescription(
      company,
      text.description(company.business_name, company.car_count),
    ),
    path: companyPath(slug),
    image: cover ? { url: cover } : undefined,
  })
}

const trailFor = (company) => [
  { name: copy.classPage.home, path: '/' },
  { name: copy.companies.crumb, path: copy.companies.path },
  { name: company.business_name, path: companyPath(company.slug) },
]

function CompanyHead({ company }) {
  const { business_name: name, car_count: count } = company
  return (
    <header className="flex max-w-2xl flex-col items-start gap-3">
      <CompanyLogo name={name} path={company.logo_path} size={80} />
      <h1 className="text-display md:text-display-lg">{name}</h1>
      <Badge tone="verified" icon={BadgeCheck}>
        {copy.liveCars.approved}
      </Badge>
      <p className="text-body text-label-2">{text.summary(name, count)}</p>
      {company.logo_path && (
        <ReportPicture
          path={company.logo_path}
          label={copy.pictureReport.logoButton}
          className="-ml-3 text-label-2"
        />
      )}
    </header>
  )
}

// What the company says about itself, and what it offers: the text that is its own on this page.
function CompanyProfile({ company }) {
  const offered = company.services.map((id) => copy.services.items[id]).filter(Boolean)
  if (!company.about && offered.length === 0) return null
  return (
    <section className="flex max-w-2xl flex-col gap-4">
      {company.about && (
        <div>
          <SectionHeading title={text.aboutTitle(company.business_name)} />
          <p className="whitespace-pre-line text-body">{company.about}</p>
        </div>
      )}
      {offered.length > 0 && (
        <div>
          <SectionHeading title={text.servicesTitle} />
          <ul className="flex flex-wrap gap-2">
            {offered.map((label) => (
              <li
                key={label}
                className="rounded-pill bg-accent-subtle px-3 py-1 text-callout text-primary"
              >
                {label}
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  )
}

function CompanyCars({ cars }) {
  const seeAll = (
    <Button href="/cars" variant="plain" size="compact" className="shrink-0 whitespace-nowrap">
      {text.all}
    </Button>
  )
  return (
    <section>
      <SectionHeading title={text.carsTitle} action={seeAll} />
      <ul className="stagger grid gap-5 md:grid-cols-2 lg:grid-cols-4">
        {cars.map((car) => (
          <CarCard key={car.id} car={car} />
        ))}
      </ul>
    </section>
  )
}

// What search engines are told about the company: where it sits in the site, and what it is.
function CompanySignals({ company, pin }) {
  const { business_name: name, car_count: count, slug } = company
  return (
    <>
      <JsonLd data={breadcrumbJsonLd(trailFor(company))} />
      <JsonLd
        data={companyJsonLd({
          name,
          description: companyDescription(company, text.summary(name, count)),
          path: companyPath(slug),
          pin,
          imageUrl: coverOf(company),
          logoUrl: avatarUrl(company.logo_path),
        })}
      />
    </>
  )
}

export default async function CompanyPage({ params }) {
  const { slug } = await params
  const { data: company, error } = await getCompany(slug)
  if (error === 'NOT_FOUND') notFound()
  if (error) return <LoadError text={text} href={companyPath(slug)} />
  const pin = companyPin(company)
  return (
    <div className="flex flex-col gap-8 md:gap-12">
      <CompanySignals company={company} pin={pin} />
      <Breadcrumbs trail={trailFor(company)} />
      <CompanyHead company={company} />
      <CompanyProfile company={company} />
      <CompanyCars cars={company.cars} />
      {pin && (
        <section className="max-w-2xl">
          <SectionHeading title={text.placeTitle} />
          <CompanyMap pin={pin} name={company.business_name} />
        </section>
      )}
    </div>
  )
}
