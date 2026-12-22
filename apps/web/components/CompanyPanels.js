import { formatFullDate, formatMoney } from '@fika/shared'
import EmptyState from '@/components/EmptyState'
import InsetList from '@/components/InsetList'
import Panel from '@/components/Panel'
import StatusBadge from '@/components/StatusBadge'
import StatusPill from '@/components/StatusPill'
import { CalendarDays, CarFront, ScrollText, Users, Waypoints } from '@/components/icons'
import { copy } from '@/copy/en'
import { factRows, momentText, personName } from '@/lib/admin-format'
import { carName } from '@/lib/car-facts'

const text = copy.adminCompanies.record

// A titled list, or one line saying there is nothing in it.
function ListPanel({ title, items, emptyText, emptyIcon }) {
  return (
    <Panel title={title} isFlush>
      {items.length ? (
        <InsetList items={items} />
      ) : (
        <EmptyState variant="inline" icon={emptyIcon} title={emptyText} />
      )}
    </Panel>
  )
}

const detailRows = (company) =>
  factRows(
    [
      ...['email', 'phone', 'registration_number', 'kra_pin', 'address', 'about'].map((field) => [
        field,
        company[field],
      ]),
      ['agreement', company.has_signed_agreement ? text.signed : text.unsigned],
    ],
    text.labels,
  )

const roleOf = (person, company) => {
  if (person.deleted_at) return text.switchedOff
  return person.id === company.owner_user_id ? text.owner : text.member
}

const teamRows = (company) =>
  company.team.map((person) => ({
    id: person.id,
    title: personName(person),
    detail: [person.email, person.phone].filter(Boolean).join(' · '),
    trailing: <StatusPill>{roleOf(person, company)}</StatusPill>,
  }))

const serviceRows = (company) =>
  company.services.map((id) => ({ id, title: copy.services.items[id] }))

const carRows = (company) =>
  company.cars.map((car) => ({
    id: car.id,
    href: `/admin/vehicles/${car.id}`,
    title: `${carName(car, copy.adminFleet.noMake)} · ${car.registration}`,
    detail: car.daily_rate_kes ? text.perDay(formatMoney(car.daily_rate_kes)) : text.noRate,
    trailing: <StatusPill>{copy.adminFleet.statuses[car.status]}</StatusPill>,
  }))

const bookingRows = (company) =>
  company.bookings.map((booking) => ({
    id: booking.id,
    href: `/admin/bookings/${booking.id}`,
    title: `${booking.reference} · ${formatMoney(booking.total_kes)}`,
    detail: `${momentText(booking.start_at)} → ${momentText(booking.end_at)}`,
    trailing: <StatusBadge status={booking.status} />,
  }))

const historyRows = (company) =>
  company.history.map((change) => ({
    id: change.id,
    title: text.changes[change.status],
    detail: [formatFullDate(change.created_at), change.actor, change.reason]
      .filter(Boolean)
      .join(' · '),
  }))

const LISTS = [
  ['team', teamRows, 'noTeam', Users],
  ['services', serviceRows, 'noServices', Waypoints],
  ['cars', carRows, 'noCars', CarFront],
  ['bookings', bookingRows, 'noBookings', CalendarDays],
  ['history', historyRows, 'noHistory', ScrollText],
]

/** Everything on record about one company: its details, then its people, services, cars, bookings, and standing. */
export default function CompanyPanels({ company }) {
  return (
    <div className="grid items-start gap-5 xl:grid-cols-2">
      <Panel title={text.details} isFlush>
        <InsetList items={detailRows(company)} />
      </Panel>
      {LISTS.map(([name, rows, empty, icon]) => (
        <ListPanel
          key={name}
          title={text[name]}
          items={rows(company)}
          emptyText={text[empty]}
          emptyIcon={icon}
        />
      ))}
    </div>
  )
}
