import { tripResponseSchema } from '@carvo/shared'
import { notFound } from 'next/navigation'
import Alert from '@/components/Alert'
import BackLink from '@/components/BackLink'
import BookingJourney from '@/components/BookingJourney'
import CancelBooking from '@/components/CancelBooking'
import LivePoll from '@/components/LivePoll'
import LoadError from '@/components/LoadError'
import MarkBookingSeen from '@/components/MarkBookingSeen'
import MyInspections from '@/components/MyInspections'
import PickupChecklist from '@/components/PickupChecklist'
import StatusBadge from '@/components/StatusBadge'
import TripOverview from '@/components/TripOverview'
import TripRating from '@/components/TripRating'
import TripTasks from '@/components/TripTasks'
import { copy } from '@/copy/en'
import { momentText } from '@/lib/admin-format'
import { apiGet } from '@/lib/api'
import { requireRole } from '@/lib/auth/session'
import { countdown, isBeforePickup, tripTasks } from '@/lib/trip'

const text = copy.journey.renter

export const metadata = { title: text.listTitle, robots: { index: false, follow: false } }

// Everything about the trip that the renter needs, and the agreement and reports that belong to it.
async function loadTrip(id, token) {
  const path = `/bookings/${encodeURIComponent(id)}`
  const [trip, agreement, reports, cancellation] = await Promise.all([
    apiGet(path, { token, schema: tripResponseSchema }),
    apiGet(`${path}/agreement`, { token }),
    apiGet('/renter/inspections', { token }),
    apiGet(`${path}/cancellation`, { token }),
  ])
  const own = (reports.data ?? []).filter((report) => report.reference === trip.data?.reference)
  return { ...trip, agreement: agreement.data, reports: own, cancellation: cancellation.data }
}

function Heading({ booking }) {
  const soon = countdown(booking, new Date())
  return (
    <header className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-display">{booking.reference}</h1>
        <StatusBadge status={booking.status} />
      </div>
      {soon && <p className="text-title-2 text-primary">{soon}</p>}
      <p className="text-footnote text-label-2">{copy.journey.live}</p>
    </header>
  )
}

// What there is to do and how far the booking has got.
function Progress({ booking, agreement, reports, cancellation }) {
  return (
    <div className="flex min-w-0 flex-col gap-6">
      <div className="stage-aside flex flex-col gap-6">
        <Tasks booking={booking} agreement={agreement} />
        <TripRating booking={booking} />
        {reports.length > 0 && <MyInspections reports={reports} />}
      </div>
      <CancelBooking bookingId={booking.id} preview={cancellation} />
    </div>
  )
}

function Tasks({ booking, agreement }) {
  const isPreparing = isBeforePickup(booking.status)
  return (
    <>
      {booking.status === 'requested' && (
        <Alert tone="info" title={copy.trip.waiting(momentText(booking.hold_expires_at))} />
      )}
      {isPreparing && <TripTasks tasks={tripTasks(booking, agreement)} bookingId={booking.id} />}
      <section aria-label={copy.journey.title}>
        <BookingJourney journey={booking.journey} forRenter />
      </section>
      {isPreparing && <PickupChecklist />}
    </>
  )
}

export default async function MyBookingPage({ params }) {
  const { id } = await params
  const { token } = await requireRole(null, `/account/bookings/${id}`)
  const { data: booking, error, ...rest } = await loadTrip(id, token)
  if (error === 'NOT_FOUND') notFound()
  if (error) return <LoadError text={copy.trip.loadFailed} href={`/account/bookings/${id}`} />
  return (
    <div className="flex flex-col gap-5">
      <BackLink href="/account/bookings">← {text.back}</BackLink>
      <MarkBookingSeen id={id} status={booking.status} />
      <Heading booking={booking} />
      {/* On a phone the things to do come first; on a wide screen the car and the facts sit beside them. */}
      <div className="stage grid items-start gap-8 lg:grid-cols-[1fr_24rem]">
        <Progress booking={booking} {...rest} />
        <div className="stage-aside min-w-0">
          <TripOverview booking={booking} />
        </div>
      </div>
      <LivePoll />
    </div>
  )
}
