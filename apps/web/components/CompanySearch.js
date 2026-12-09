import Button from '@/components/Button'
import { TYPED_TEXT } from '@/components/Field'
import { Search } from '@/components/icons'
import { copy } from '@/copy/en'
import { cx } from '@/lib/cx'

const text = copy.adminCompanies

/** Search by name. A plain form that changes the page's address, so it works before any script loads. */
export default function CompanySearch({ action, status, words }) {
  return (
    <form action={action} role="search" className="flex flex-wrap items-center gap-2">
      {status && <input type="hidden" name="status" value={status} />}
      <label className="flex min-h-compact flex-1 items-center gap-2 rounded-control border border-separator bg-surface px-3 focus-within:ring-2 focus-within:ring-accent md:max-w-sm">
        <Search size={16} className="text-label-2" aria-hidden="true" />
        <span className="sr-only">{text.search}</span>
        <input
          type="search"
          name="q"
          maxLength={80}
          defaultValue={words}
          placeholder={text.search}
          className={cx('w-full bg-transparent outline-none placeholder:text-label-3', TYPED_TEXT)}
        />
      </label>
      <Button type="submit" variant="tonal" size="compact" isFullWidth={false}>
        {text.searchSubmit}
      </Button>
    </form>
  )
}
