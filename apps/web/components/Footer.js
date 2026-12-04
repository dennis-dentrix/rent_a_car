import { brand } from '@fika/shared/brand'
import Link from 'next/link'
import AskButton from '@/components/AskButton'
import ConsentLink from '@/components/ConsentLink'
import CopyrightYear from '@/components/CopyrightYear'
import Logo from '@/components/Logo'
import ThemeToggle from '@/components/ThemeToggle'
import { copy } from '@/copy/en'
import { topLinks } from '@/lib/nav'

const ITEM = 'flex min-h-touch items-center text-left text-label-2 hover:text-label'

function PageLink({ href, label }) {
  return (
    <Link href={href} className={ITEM}>
      {label}
    </Link>
  )
}

const hireItems = () =>
  [
    ...topLinks,
    { href: '/rental-companies', label: copy.footer.companies },
    { href: '/#how', label: copy.nav.how },
  ].map((link) => <PageLink key={link.href} {...link} />)

const helpItems = () => [
  <AskButton key="ask" className={ITEM}>
    {copy.footer.message}
  </AskButton>,
  <PageLink key="guides" href="/blog" label={copy.footer.guides} />,
  <PageLink key="operators" href="/operators" label={copy.footer.operators} />,
]

const legalItems = () => [
  ...[
    [copy.privacy, copy.footer.privacy],
    [copy.terms, copy.footer.terms],
    [copy.fraudWarning, copy.footer.fraud],
  ].map(([page, label]) => <PageLink key={page.path} href={page.path} label={label} />),
  <ConsentLink key="consent" className={ITEM} />,
]

function Group({ title, items }) {
  return (
    <div>
      <p className="mb-1 text-callout font-semibold">{title}</p>
      <ul className="text-callout">
        {items.map((item) => (
          <li key={item.key}>{item}</li>
        ))}
      </ul>
    </div>
  )
}

/**
 * Three short named groups of links, the appearance choice, and the maker line. The descriptor lives here, not in the
 * header. Links point only at pages that exist.
 */
export default function Footer() {
  return (
    <footer className="mt-16 border-t border-separator bg-bg-grouped">
      <div className="mx-auto flex max-w-page flex-col gap-8 px-gutter py-10 md:flex-row md:justify-between md:px-6 lg:px-10">
        <div className="flex max-w-xs flex-col items-start gap-4">
          <Logo />
          <p className="text-callout text-label-2">{copy.footer.descriptor}</p>
          <ThemeToggle isAlignedLeft />
        </div>
        <nav
          aria-label={copy.footer.nav}
          className="grid grid-cols-2 gap-x-6 gap-y-8 md:grid-cols-3 md:gap-8 lg:gap-16"
        >
          <Group title={copy.footer.hire} items={hireItems()} />
          <Group title={copy.footer.help} items={helpItems()} />
          <Group title={copy.footer.legal} items={legalItems()} />
        </nav>
      </div>
      <p className="mx-auto max-w-page border-t border-separator px-gutter py-5 text-footnote text-label-2 md:px-6 lg:px-10">
        © <CopyrightYear /> · {copy.footer.maker(brand.legalName)}
      </p>
    </footer>
  )
}
