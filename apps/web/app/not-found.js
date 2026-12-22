import NotFoundScreen from '@/components/NotFoundScreen'
import { copy } from '@/copy/en'

export const metadata = { title: copy.errors.notFound.title }

// Outside every layout, so it brings the page's main area itself.
export default function NotFound() {
  return (
    <main>
      <NotFoundScreen />
    </main>
  )
}
