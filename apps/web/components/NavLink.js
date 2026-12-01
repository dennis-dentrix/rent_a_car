'use client'

import LinkPending from '@/components/LinkPending'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import NavBadge from '@/components/NavBadge'
import { cx } from '@/lib/cx'
import { NAV_ICONS } from '@/lib/nav-icons'

// `isExact` is for a section's home page, which would otherwise count as current on every page inside the section.
const isActivePath = (pathname, href, isExact) =>
  pathname === href || (!isExact && pathname.startsWith(`${href}/`))

// The side menu: a pill that gains a tint when current.
const PILL = {
  rail: 'min-h-touch w-full justify-start gap-3 px-4 text-callout font-medium',
}

function TabItem({ Icon, isActive, badge, children }) {
  return (
    <>
      <span
        className={cx(
          'relative flex h-8 w-full max-w-16 items-center justify-center rounded-pill transition-colors duration-fast',
          isActive && 'bg-accent-subtle',
        )}
      >
        <LinkPending size={24}>
          <Icon size={24} strokeWidth={isActive ? 2.25 : 1.75} aria-hidden="true" />
        </LinkPending>
        {badge && <NavBadge name={badge} className="absolute right-1 top-0" />}
      </span>
      <span className="max-w-full truncate text-caption">{children}</span>
    </>
  )
}

// A phone's tab: the icon in a pill over its name.
function TabLink({ href, Icon, isActive, badge, current, children }) {
  return (
    <Link
      href={href}
      aria-current={isActive ? 'page' : undefined}
      className={cx(
        'flex min-w-0 flex-1 flex-col items-center gap-1 py-2 transition-transform duration-fast active:scale-[0.95]',
        current,
      )}
    >
      <TabItem Icon={Icon} isActive={isActive} badge={badge}>
        {children}
      </TabItem>
    </Link>
  )
}

// A rail entry: the icon over its name, with a bar at the left edge on the current page.
function RailLink({ href, Icon, isActive, badge, children }) {
  return (
    <Link
      href={href}
      aria-current={isActive ? 'page' : undefined}
      className={cx(
        'state-layer relative flex min-h-touch w-full flex-col items-center gap-1 px-1 py-2 text-center',
        isActive ? 'text-primary' : 'text-label-3 hover:text-label',
      )}
    >
      {isActive && <span className="absolute inset-y-2 left-0 w-1 rounded-pill bg-primary" />}
      <span className="relative">
        <Icon size={22} strokeWidth={isActive ? 2.25 : 1.75} aria-hidden="true" />
        {badge && <NavBadge name={badge} className="absolute -right-3 -top-2" />}
      </span>
      <span className="text-caption">{children}</span>
    </Link>
  )
}

// The variants drawn their own way: the desktop rail's entry and the phone's tab.
const SPECIAL = { icon: RailLink, tab: TabLink }

/** A link that knows when it is the current page: a tint and a bolder label, never colour alone. */
export default function NavLink({
  href,
  icon,
  variant = 'rail',
  isExact = false,
  badge,
  children,
}) {
  const isActive = isActivePath(usePathname(), href, isExact)
  const Icon = NAV_ICONS[icon]
  const current = isActive ? 'text-accent' : 'text-label-2 hover:text-label'
  const Special = SPECIAL[variant]
  if (Special) {
    return (
      <Special href={href} Icon={Icon} isActive={isActive} badge={badge} current={current}>
        {children}
      </Special>
    )
  }
  return (
    <Link
      href={href}
      aria-current={isActive ? 'page' : undefined}
      className={cx(
        'state-layer inline-flex items-center rounded-pill',
        PILL[variant],
        current,
        isActive && 'bg-accent-subtle',
      )}
    >
      {Icon && <Icon size={20} aria-hidden="true" />}
      {children}
      <LinkPending size={16} className="ml-2" />
    </Link>
  )
}
