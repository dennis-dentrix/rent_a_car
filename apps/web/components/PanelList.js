import { copy } from '@/copy/en'
import EmptyState from '@/components/EmptyState'

/** A panel's list of rows, or the line that says it could not be loaded or that there is nothing yet. */
export default function PanelList({ error, isEmpty, empty, icon, children }) {
  if (error) return <p className="text-error">{copy.admin.loadError}</p>
  if (isEmpty) return <EmptyState variant="inline" icon={icon} title={empty} />
  return <ul className="divide-y divide-separator">{children}</ul>
}
