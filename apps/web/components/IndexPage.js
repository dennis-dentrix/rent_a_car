import Breadcrumbs from '@/components/Breadcrumbs'
import JsonLd from '@/components/JsonLd'
import { copy } from '@/copy/en'
import { breadcrumbJsonLd } from '@/lib/structured-data'

/**
 * The frame of a page that lists things: the trail from the home page, a headline and a line under it, then the list as
 * `children`. `text` is the page's copy with `path`, `crumb`, `title`, and `subtitle`.
 */
export default function IndexPage({ text, children }) {
  const trail = [
    { name: copy.classPage.home, path: '/' },
    { name: text.crumb, path: text.path },
  ]
  return (
    <div className="flex flex-col gap-8 md:gap-12">
      <JsonLd data={breadcrumbJsonLd(trail)} />
      <Breadcrumbs trail={trail} />
      <header className="max-w-2xl">
        <h1 className="text-display md:text-display-lg">{text.title}</h1>
        <p className="mt-3 text-body text-label-2">{text.subtitle}</p>
      </header>
      {children}
    </div>
  )
}
