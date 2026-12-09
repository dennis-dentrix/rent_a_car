import AdminFilters from '@/components/AdminFilters'
import BookingList from '@/components/BookingList'
import Button from '@/components/Button'
import HomeCars from '@/components/HomeCars'
import LargeTitle from '@/components/LargeTitle'
import LoadError from '@/components/LoadError'
import NextBooking from '@/components/NextBooking'
import { copy } from '@/copy/en'
import { requireRole } from '@/lib/auth/session'
import { loadMyBookings } from '@/lib/my-bookings'
import { withParams } from '@/lib/query'
import { CalendarCheck, CalendarDays } from '@/components/icons'
import EmptyState from '@/components/EmptyState'

const text = copy.journey.renter

export const metadata = { title: text.listTitle, robots: { index: false, follow: false } }

const VIEWS = [
  { value: '', label: copy.trip.views.upcoming },
  { value: 'past', label: copy.trip.views.past },
]
const base = '/account/bookings'

function Upcoming({ next, upcoming, left, names }) {
  if (!next) return <EmptyState variant="card" icon={CalendarDays} title={copy.trip.noUpcoming} />
  return (
    <>
      <NextBooking booking={next} typeName={names.get(next.class_id)} left={left} />
      <BookingList title={copy.trip.upcoming} bookings={upcoming} names={names} />
    </>
  )
}

function Past({ past, names, againPaths, olderCursor }) {
  if (!past.length)
    return <EmptyState variant="card" icon={CalendarCheck} title={copy.trip.noPast} />
  return (
    <>
      <BookingList title={copy.trip.past} bookings={past} names={names} againPaths={againPaths} />
      {olderCursor && (
        <Button
          href={withParams(base, { view: 'past', older: olderCursor })}
          variant="tonal"
          className="self-start"
        >
          {copy.trip.older}
        </Button>
      )}
    </>
  )
}

// One list at a time, chosen by the tabs and kept in the address, so Back returns to it.
function Lists({ view, ...page }) {
  const List = view === 'past' ? Past : Upcoming
  return (
    <>
      <AdminFilters base={base} name="view" current={view} options={VIEWS} />
      <List {...page} />
    </>
  )
}

// What is next and what to do about it, what has been, and the cars that can be booked now.
export default async function MyBookingsPage({ searchParams }) {
  const { older, view = older ? 'past' : '' } = await searchParams
  const { token } = await requireRole(null, '/account/bookings')
  const page = await loadMyBookings(token, older)
  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <LargeTitle subtitle={text.listSubtitle}>{text.listTitle}</LargeTitle>
        <Button href="/cars" className="mb-5">
          {copy.trip.hireAnother}
        </Button>
      </div>
      {page.error && <LoadError text={copy.trip.listFailed} href="/account/bookings" />}
      {page.isEmpty && <p className="text-body text-label-2">{copy.trip.nothingYet}</p>}
      {!page.error && !page.isEmpty && <Lists view={view} {...page} />}
      <HomeCars cars={page.cars} />
    </div>
  )
}
