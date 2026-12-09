import { formatShortDate } from '@fika/shared'
import { enquiryUpdateAction } from '@/app/admin/actions'
import AdminDecision from '@/components/AdminDecision'
import Button from '@/components/Button'
import EnquiryReplyForm from '@/components/EnquiryReplyForm'
import InsetList from '@/components/InsetList'
import Panel from '@/components/Panel'
import { copy } from '@/copy/en'
import { momentText } from '@/lib/admin-format'
import { absoluteUrl } from '@/lib/site'

const text = copy.admin.enquiries

const replyItem = (reply) => ({
  id: reply.id,
  title: reply.body,
  detail: [momentText(reply.created_at), reply.author?.full_name].filter(Boolean).join(' · '),
})

/** What has been answered, and the box to answer with. */
export function EnquiryConversation({ enquiry }) {
  const { replies } = enquiry
  return (
    <Panel title={text.replyTitle}>
      <div className="flex flex-col gap-4">
        {replies.length > 0 && (
          <section aria-label={text.repliesTitle}>
            <InsetList items={replies.map(replyItem)} />
          </section>
        )}
        {enquiry.email ? (
          <EnquiryReplyForm id={enquiry.id} sentCount={replies.length} />
        ) : (
          <p className="text-cell text-label-2">{text.noEmail}</p>
        )}
      </div>
    </Panel>
  )
}

const bookingItem = (booking) => ({
  id: booking.id,
  href: `/admin/bookings/${booking.id}`,
  title: booking.reference,
  detail: `${copy.status[booking.status]} · ${formatShortDate(booking.start_at)}`,
})

const connectAnswer = (booking) => ({
  value: booking.id,
  label: `${text.connect}: ${booking.reference}`,
  variant: 'tonal',
})

function Bookings({ enquiry }) {
  const { bookings } = enquiry.person
  if (!bookings.length) {
    return <p className="text-cell text-label-2">{text.noBookings(absoluteUrl('/cars'))}</p>
  }
  return (
    <section aria-label={text.bookingsTitle} className="flex flex-col gap-2">
      <InsetList items={bookings.map(bookingItem)} />
      {!enquiry.converted_booking_id && (
        <AdminDecision
          action={enquiryUpdateAction}
          id={enquiry.id}
          answerName="booking_id"
          answers={bookings.map(connectAnswer)}
        />
      )}
    </section>
  )
}

function CompanyAccount({ operator }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <p className="text-cell">{text.companyAccount(operator.business_name, operator.status)}</p>
      <Button href="/admin/operators" variant="tonal" size="compact">
        {text.viewCompanies}
      </Button>
    </div>
  )
}

/** Who is asking, as far as an account says: a renter and their bookings, or someone who runs a company. */
export function EnquiryPerson({ enquiry }) {
  const { person } = enquiry
  return (
    <Panel title={text.personTitle} hint={person?.full_name}>
      {!person && (
        <p className="text-cell text-label-2">
          {text.noAccount} {text.noBookings(absoluteUrl('/cars'))}
        </p>
      )}
      {person?.operator && <CompanyAccount operator={person.operator} />}
      {person && !person.operator && <Bookings enquiry={enquiry} />}
    </Panel>
  )
}

/** Close an enquiry that will not become a booking, or reopen it. */
export function EnquiryClose({ enquiry }) {
  if (enquiry.converted_booking_id) return null
  const isClosed = Boolean(enquiry.closed_at)
  const answer = {
    value: String(!isClosed),
    label: isClosed ? text.reopen : text.close,
    variant: 'tonal',
  }
  return (
    <AdminDecision
      action={enquiryUpdateAction}
      id={enquiry.id}
      answerName="is_closed"
      answers={[answer]}
    />
  )
}
