import AgreementPanel from '@/components/AgreementPanel'
import Alert from '@/components/Alert'
import BookingHead from '@/components/BookingHead'
import BookingFacts, { BookingTimeline } from '@/components/BookingFacts'
import BookingInspections from '@/components/BookingInspections'
import ChangeDates from '@/components/ChangeDates'
import ConsoleJourney from '@/components/ConsoleJourney'
import HireNextStep from '@/components/HireNextStep'
import PaymentPanel from '@/components/PaymentPanel'
import RenterDocuments from '@/components/RenterDocuments'
import RequestAnswer from '@/components/RequestAnswer'
import { copy } from '@/copy/en'
import { loadBooking } from '@/lib/booking-load'
import { getOperatorClassNames, requireOperator } from '@/lib/console'
import { canChangeDates, showsDocuments } from '@/lib/hire'

const text = copy.operatorConsole.bookings

export const metadata = { title: text.detail }

export default async function ConsoleBookingPage({ params }) {
  const { id } = await params
  const { token } = await requireOperator()
  const { booking, error, classNames } = await loadBooking(`/operator/bookings/${id}`, token, () =>
    getOperatorClassNames(token),
  )
  if (error) return <Alert tone="error" title={copy.admin.loadError} />
  return (
    <div className="flex max-w-3xl flex-col gap-6">
      <BookingHead booking={booking} backHref="/console/bookings" backLabel={text.back} />
      <BookingFacts booking={booking} className={classNames.get(booking.class_id)} />
      {booking.status === 'requested' ? (
        <RequestAnswer booking={booking} />
      ) : (
        <HireNextStep booking={booking} />
      )}
      {showsDocuments(booking.status) && <RenterDocuments bookingId={id} token={token} />}
      {booking.status !== 'requested' && <AgreementPanel bookingId={id} token={token} />}
      <ConsoleJourney bookingId={id} startAt={booking.start_at} token={token} />
      <BookingInspections bookingId={id} token={token} />
      <PaymentPanel booking={booking} />
      {canChangeDates(booking.status) && (
        <ChangeDates bookingId={id} hasChanged={booking.date_changes > 0} />
      )}
      <BookingTimeline events={booking.events} />
    </div>
  )
}
