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

const text = copy.journey.renter

export const metadata = { title: text.listTitle, robots: { index: false, follow: false } }

function Bookings({ next, upcoming, past, left, names, againPaths }) {
  return (
    <>
      {next && <NextBooking booking={next} typeName={names.get(next.class_id)} left={left} />}
      <BookingList title={copy.trip.upcoming} bookings={upcoming} names={names} />
      <BookingList title={copy.trip.past} bookings={past} names={names} againPaths={againPaths} />
    </>
  )
}

// What is next and what to do about it, what has been, and the cars that can be booked now.
export default async function MyBookingsPage({ searchParams }) {
  const { older } = await searchParams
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
      {!page.error && <Bookings {...page} />}
      {page.olderCursor && (
        <Button
          href={withParams('/account/bookings', { older: page.olderCursor })}
          variant="tonal"
          className="self-start"
        >
          {copy.trip.older}
        </Button>
      )}
      <HomeCars cars={page.cars} />
    </div>
  )
}
