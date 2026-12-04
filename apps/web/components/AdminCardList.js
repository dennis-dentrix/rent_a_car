import AdminPage from '@/components/AdminPage'
import Alert from '@/components/Alert'
import { copy } from '@/copy/en'
import EmptyState from '@/components/EmptyState'

/**
 * A stack of cards with the two states every admin list has: it could not load, or there is nothing in it. `Card` draws
 * one item, and `cardProps` is whatever else it needs.
 */
export default function AdminCardList({ items, error, emptyText, emptyIcon, Card, cardProps }) {
  return (
    <>
      {error && <Alert tone="error" title={copy.admin.loadError} />}
      {emptyText && items?.length === 0 && (
        <EmptyState variant="card" icon={emptyIcon} title={emptyText} />
      )}
      <ul className="flex flex-col gap-4">
        {(items ?? []).map((item) => (
          <Card key={item.id} item={item} {...cardProps} />
        ))}
      </ul>
    </>
  )
}

/** An admin page that is only such a list. `text` is { title, subtitle, empty }, and `icon` stands for an empty one. */
export function AdminCardPage({ text, icon, ...list }) {
  return (
    <AdminPage title={text.title} subtitle={text.subtitle} isNarrow>
      <AdminCardList {...list} emptyText={text.empty} emptyIcon={icon} />
    </AdminPage>
  )
}
