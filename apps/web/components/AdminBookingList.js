import { formatMoney } from '@fika/shared'
import DataTable from '@/components/DataTable'
import StatusBadge from '@/components/StatusBadge'
import { copy } from '@/copy/en'
import { momentText, personName } from '@/lib/admin-format'

const text = copy.admin.bookings

const companyColumn = {
  key: 'company',
  label: text.company,
  render: (booking) => booking.company ?? '—',
}

const columns = (classNames, showsCompany) => [
  {
    key: 'booking',
    label: text.title,
    render: (booking) => (
      <span className="flex flex-col">
        <span className="font-bold">{personName(booking.customer)}</span>
        <span className="num text-meta text-primary">{booking.reference}</span>
      </span>
    ),
  },
  {
    key: 'class',
    label: text.vehicle,
    render: (booking) => classNames.get(booking.class_id) ?? '—',
  },
  ...(showsCompany ? [companyColumn] : []),
  {
    key: 'dates',
    label: text.dates,
    render: (booking) => (
      <span className="num flex flex-col">
        <span>{momentText(booking.start_at)}</span>
        <span className="text-meta text-label-2">{text.handover[booking.handover_type]}</span>
      </span>
    ),
  },
  {
    key: 'total',
    label: text.total,
    isEnd: true,
    render: (booking) => <span className="font-bold">{formatMoney(booking.total_kes)}</span>,
  },
  {
    key: 'status',
    label: copy.consoleUi.fleet.status,
    render: (b) => <StatusBadge status={b.status} />,
  },
]

/**
 * Bookings as a table: who, which class, when, how much, and the status. Each row opens the booking. `showsCompany`
 * adds the rental company, for the admin; a company's own list has no use for it.
 */
export default function AdminBookingList({
  bookings,
  classNames,
  basePath = '/admin/bookings',
  showsCompany = false,
}) {
  return (
    <DataTable
      columns={columns(classNames, showsCompany)}
      rows={bookings}
      getRowId={(booking) => booking.id}
      getRowHref={(booking) => `${basePath}/${booking.id}`}
    />
  )
}
