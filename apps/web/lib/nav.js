import { formatMoney } from '@carvo/shared'
import { copy } from '@/copy/en'
import { bookingsEntry } from '@/lib/bookings-entry'
import { companyPath } from '@/lib/companies'
import { listedTypes } from '@/lib/live-cars'

const BOOKINGS_TAB = {
  href: '/account/bookings',
  label: copy.nav.bookings,
  icon: 'bookings',
  badge: 'booking_updates',
}

/**
 * The last tab on a phone: "Sign in" for a visitor, "Trips" for a renter, and the dashboard for a company or admin.
 * `who` is null until the server has answered; `hasHint` says someone seems to be signed in meanwhile.
 */
export function accountTab(who, hasHint) {
  if (who?.home === '/account') return BOOKINGS_TAB
  if (who) return { href: who.home, label: copy.nav.dashboard, icon: 'today' }
  if (hasHint) return { href: '/account', label: copy.nav.account, icon: 'user' }
  return { href: '/auth', label: copy.nav.signIn, icon: 'signIn' }
}

const MESSAGES_TAB = {
  href: '/account/messages',
  label: copy.messages.title,
  icon: 'messages',
  badge: 'unread_messages',
}

// Bookings are always in the navigation (owner, 30 November 2026). A visitor is asked to sign in and arrives at
// theirs; a company goes to its own; the admin has none here.
function bookingsLinks(who) {
  if (!who) return [BOOKINGS_TAB]
  const entry = bookingsEntry(who.home)
  return entry ? [{ ...entry, label: copy.nav.bookings, icon: 'bookings' }] : []
}

// Customer navigation on phones. Only pages that exist. A renter's own tab at the end is already their bookings.
export const customerTabs = (who, hasHint) => [
  { href: '/', label: copy.nav.home, icon: 'home', isExact: true },
  { href: '/cars', label: copy.nav.cars, icon: 'car' },
  ...(who?.home === '/account' ? [MESSAGES_TAB] : bookingsLinks(who)),
  accountTab(who, hasHint),
]

// The places of the public site. Car hire, transfers, and events are reasons to hire, not places of their own
// (owner, 30 November 2026): they are chosen in the search and offered on the home page.
export const topLinks = [{ href: '/cars', label: copy.nav.cars }]

// The slim rail down the left of a wide screen (owner's reference design, 30 November 2026): the cars, then what
// is the visitor's own.
export const railItems = (who) => [
  { href: '/', label: copy.nav.home, icon: 'home', isExact: true },
  { href: '/cars', label: copy.nav.cars, icon: 'car' },
  ...bookingsLinks(who),
  { href: '/cars?saved=1', label: copy.nav.saved, icon: 'saved' },
  ...(who?.home === '/account' ? [MESSAGES_TAB] : []),
]

// Operator console: four tabs on phones, a side rail from tablet up. Admin gets its own list when built.
export const consoleTabs = [
  { href: '/console', label: copy.console.dashboard, icon: 'today' },
  { href: '/console/bookings', label: copy.console.bookings, icon: 'requests' },
  { href: '/console/fleet', label: copy.console.fleet, icon: 'fleet' },
  { href: '/console/help', label: copy.nav.help, icon: 'help' },
]

const BUDGETS_KES = [3000, 5000, 8000, 15000]
const COMPANIES_SHOWN = 6

/**
 * The columns of the header's car menu. Only what has cars behind it is offered: types with a car listed, budgets
 * the cheapest car fits, and companies the API lists. An empty column is left out.
 */
export function carMenuColumns({ classes = [], companies = [] }) {
  const text = copy.liveCars.menu
  const types = listedTypes(classes)
  const cheapest = Math.min(...types.map((type) => type.price_per_day_kes))
  const columns = [
    {
      title: text.types,
      links: types.map((type) => ({ href: `/cars?types=${type.slug}`, label: type.name })),
    },
    {
      title: text.budgets,
      links: BUDGETS_KES.filter((budget) => budget >= cheapest).map((budget) => ({
        href: `/cars?max=${budget}`,
        label: text.under(formatMoney(budget)),
      })),
    },
    {
      title: text.companies,
      links: companies.slice(0, COMPANIES_SHOWN).map((company) => ({
        href: companyPath(company.slug),
        label: company.business_name,
      })),
    },
  ]
  return columns.filter((column) => column.links.length > 0)
}
