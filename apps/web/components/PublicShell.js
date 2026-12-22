import CustomerTabBar from '@/components/CustomerTabBar'
import Footer from '@/components/Footer'
import Header from '@/components/Header'
import SiteRail from '@/components/SiteRail'
import { copy } from '@/copy/en'

// Room for the fixed tab bar and the home indicator on phones.
const TAB_CLEARANCE =
  'pb-[calc(theme(spacing.tabbar)+env(safe-area-inset-bottom))] lg:pb-0 lg:pl-rail'

/** Public and account pages: the rail or the phone tab bar, the header, content, and footer. */
export default function PublicShell({ suggestions, carMenu, children }) {
  return (
    <div className={TAB_CLEARANCE}>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-toast focus:rounded-control focus:bg-surface focus:px-4 focus:py-3 focus:shadow-2"
      >
        {copy.nav.skip}
      </a>
      <SiteRail />
      <Header suggestions={suggestions} carMenu={carMenu} />
      <main
        id="main"
        tabIndex={-1}
        className="mx-auto min-h-[60dvh] max-w-page px-gutter py-6 md:px-6 lg:px-10"
      >
        {children}
      </main>
      <Footer />
      <CustomerTabBar />
    </div>
  )
}
