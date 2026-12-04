import { BOOKING_STATUSES } from '@fika/shared'
import AdminBookingList from '@/components/AdminBookingList'
import AdminFilters from '@/components/AdminFilters'
import AdminMoreLink from '@/components/AdminMoreLink'
import AdminPage from '@/components/AdminPage'
import Panel from '@/components/Panel'
import { copy } from '@/copy/en'
import { adminGet } from '@/lib/admin'
import { nextPageHref } from '@/lib/admin-format'
import { ClipboardList } from '@/components/icons'
import EmptyState from '@/components/EmptyState'

const OPTIONS = [
  { value: '', label: copy.admin.bookings.all },
  ...BOOKING_STATUSES.map((value) => ({ value, label: copy.status[value] })),
]

/**
 * The list of bookings with its status filter and older pages, for the admin (all bookings) or an operator (its own).
 * `listPath` is the API list, `basePath` this page's address, and `labels` is { title, subtitle, empty }.
 */
export default async function BookingsScreen({
  listPath,
  basePath,
  labels,
  token,
  query,
  classNames,
  showsCompany,
}) {
  const { status, cursor } = query
  const filter = BOOKING_STATUSES.includes(status) ? status : undefined
  const list = await adminGet(listPath, token, { status: filter, cursor })
  const older = nextPageHref(basePath, filter ? { status: filter } : {}, list.meta?.next_cursor)
  return (
    <AdminPage title={labels.title} subtitle={labels.subtitle} hasError={Boolean(list.error)}>
      <AdminFilters base={basePath} name="status" current={filter} options={OPTIONS} />
      <Panel isFlush>
        {list.data?.length > 0 ? (
          <AdminBookingList
            bookings={list.data}
            classNames={classNames}
            basePath={basePath}
            showsCompany={showsCompany}
          />
        ) : (
          <EmptyState icon={ClipboardList} title={labels.empty} />
        )}
      </Panel>
      <AdminMoreLink href={older}>{copy.admin.bookings.more}</AdminMoreLink>
    </AdminPage>
  )
}
