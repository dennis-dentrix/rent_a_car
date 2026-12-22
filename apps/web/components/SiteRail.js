'use client'

import Link from 'next/link'
import Logo from '@/components/Logo'
import NavLink from '@/components/NavLink'
import { copy } from '@/copy/en'
import { railItems } from '@/lib/nav'
import { useWho } from '@/lib/use-who'

/** The public site's navigation on a wide screen: an icon with its name for each place, down the left side. */
export default function SiteRail() {
  const { who } = useWho()
  return (
    <aside
      aria-label={copy.nav.main}
      className="fixed inset-y-0 left-0 z-header hidden w-rail flex-col items-center gap-4 overflow-y-auto border-r border-separator bg-surface py-4 lg:flex"
    >
      <Link href="/" aria-label={copy.nav.home} className="inline-flex min-h-touch items-center">
        <Logo variant="mark" size={36} />
      </Link>
      <nav aria-label={copy.nav.main} className="flex w-full flex-col gap-1">
        {railItems(who).map(({ label, ...link }) => (
          <NavLink key={link.href} variant="icon" {...link}>
            {label}
          </NavLink>
        ))}
      </nav>
    </aside>
  )
}
