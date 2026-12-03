import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, BadgeCheck, CarFront } from '@/components/icons'
import CompanyLogo from '@/components/CompanyLogo'
import { copy } from '@/copy/en'
import { companyPath } from '@/lib/companies'
import { cx } from '@/lib/cx'
import { mediaUrl } from '@/lib/media'

const text = copy.companies
const SERVICES_SHOWN = 3
const PHOTO_SIZES = '(min-width: 64em) 30vw, (min-width: 48em) 50vw, 100vw'

// Photos of the company's own cars across the top; with none, the brand's own panel.
function Cover({ paths }) {
  const photos = paths
    .map((path) => mediaUrl(path, process.env.NEXT_PUBLIC_MEDIA_BASE_URL))
    .filter(Boolean)
  return (
    <div className="relative flex h-40 gap-0.5 overflow-hidden bg-hero" aria-hidden="true">
      {photos.map((src) => (
        <div key={src} className="relative flex-1 overflow-hidden">
          <Image
            src={src}
            alt=""
            fill
            sizes={PHOTO_SIZES}
            className="object-cover transition-transform duration-slow group-hover:scale-[1.04]"
          />
        </div>
      ))}
      {photos.length === 0 && (
        <CarFront size={128} className="absolute -bottom-4 right-4 text-on-hero opacity-20" />
      )}
    </div>
  )
}

function Identity({ company, titleAs: Title }) {
  return (
    <>
      {/* The ring takes the shape of what it holds: square for a logo, round for initials. */}
      <span
        className={cx(
          'relative -mt-10 w-fit bg-surface p-1 shadow-2',
          company.logo_path ? 'rounded-card' : 'rounded-pill',
        )}
      >
        <CompanyLogo name={company.business_name} path={company.logo_path} size={72} />
      </span>
      <div>
        <Title className="flex items-center gap-1.5 text-title-2">
          {company.business_name}
          <BadgeCheck size={20} isFilled className="shrink-0 text-primary" aria-hidden="true" />
        </Title>
        <p className="text-footnote text-label-2">{copy.liveCars.approved}</p>
      </div>
    </>
  )
}

function Services({ ids }) {
  const names = ids.map((id) => copy.services.items[id]).filter(Boolean)
  if (names.length === 0) return null
  const hidden = names.length - SERVICES_SHOWN
  return (
    <ul className="flex flex-wrap gap-1.5">
      {names.slice(0, SERVICES_SHOWN).map((name) => (
        <li key={name} className="rounded-pill bg-fill px-3 py-1 text-footnote">
          {name}
        </li>
      ))}
      {hidden > 0 && <li className="px-1 py-1 text-footnote text-label-2">{text.more(hidden)}</li>}
    </ul>
  )
}

function Footer({ count }) {
  return (
    <div className="mt-auto flex items-center justify-between gap-3 border-t border-separator pt-4">
      <span className="flex items-center gap-2 text-callout font-semibold">
        <CarFront size={20} className="text-label-2" aria-hidden="true" />
        {text.cars(count)}
      </span>
      <span className="inline-flex min-h-compact items-center gap-1.5 rounded-pill bg-accent-subtle px-4 text-callout font-semibold text-primary">
        {text.view}
        <ArrowRight size={16} aria-hidden="true" />
      </span>
    </div>
  )
}

function CompanyCard({ company, titleAs }) {
  return (
    <Link
      href={companyPath(company.slug)}
      aria-label={text.open(company.business_name)}
      className="group flex h-full flex-col overflow-hidden rounded-panel border border-separator bg-surface shadow-1 transition-[box-shadow,transform] duration-standard hover:-translate-y-0.5 hover:shadow-2"
    >
      <Cover paths={company.cover_paths ?? []} />
      <div className="flex flex-1 flex-col gap-3 px-5 pb-5">
        <Identity company={company} titleAs={titleAs} />
        {company.about && <p className="line-clamp-2 text-callout text-label-2">{company.about}</p>}
        <Services ids={company.services ?? []} />
        <Footer count={company.car_count} />
      </div>
    </Link>
  )
}

/** The approved companies as profiles, each a link to its page. `titleAs` is the heading level of a name. */
export default function CompanyCards({ companies, titleAs = 'h2' }) {
  return (
    <ul className="stagger grid gap-5 md:grid-cols-2 lg:grid-cols-3">
      {companies.map((company) => (
        <li key={company.id}>
          <CompanyCard company={company} titleAs={titleAs} />
        </li>
      ))}
    </ul>
  )
}
