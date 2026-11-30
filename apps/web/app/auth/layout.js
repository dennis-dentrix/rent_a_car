import { brand } from '@carvo/shared/brand'
import AuthShell from '@/components/AuthShell'
import { copy } from '@/copy/en'

export const metadata = {
  title: { default: `${copy.auth.meta.title} | ${brand.name}`, template: `%s | ${brand.name}` },
  robots: { index: false, follow: false },
}

// Sign-in pages have their own frame, not the site's header and footer.
export default function AuthLayout({ children }) {
  return <AuthShell>{children}</AuthShell>
}
