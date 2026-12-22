import Alert from '@/components/Alert'
import BackLink from '@/components/BackLink'
import Badge from '@/components/Badge'
import Button from '@/components/Button'
import { EnquiryClose, EnquiryConversation, EnquiryPerson } from '@/components/EnquiryActions'
import InsetList from '@/components/InsetList'
import PageHeader from '@/components/PageHeader'
import { copy } from '@/copy/en'
import { adminGet, orNotFound, requireAdmin } from '@/lib/admin'
import { enquirerName, factRows, momentText } from '@/lib/admin-format'
import { carName } from '@/lib/car-facts'

const text = copy.admin.enquiries

export const metadata = { title: text.title }

const carText = (vehicle) =>
  vehicle && `${carName(vehicle, copy.adminFleet.noMake)} · ${vehicle.registration}`

const datesText = ({ start_at: from, end_at: to }) =>
  from && `${momentText(from)} → ${momentText(to)}`

const facts = (enquiry) =>
  factRows(
    [
      ['received', momentText(enquiry.created_at)],
      ['message', enquiry.message],
      ['email', enquiry.email],
      ['phone', enquiry.phone],
      ['carClass', enquiry.car_class?.name],
      ['car', carText(enquiry.vehicle)],
      ['company', enquiry.vehicle?.operator?.business_name],
      ['dates', datesText(enquiry)],
    ],
    text,
  )

const stateOf = (enquiry) => {
  if (enquiry.converted_booking_id) return text.converted
  return enquiry.closed_at ? text.closed : text.open
}

export default async function AdminEnquiryPage({ params }) {
  const { id } = await params
  const { token } = await requireAdmin()
  const { data, error } = orNotFound(await adminGet(`/staff/enquiries/${id}`, token))
  if (error) return <Alert tone="error" title={copy.admin.loadError} />
  const bookingId = data.converted_booking_id
  return (
    <div className="flex max-w-3xl flex-col gap-6">
      <BackLink href="/admin/enquiries">← {text.title}</BackLink>
      <PageHeader
        eyebrow={text.source[data.source]}
        title={enquirerName(data, text.noName)}
        actions={<Badge>{stateOf(data)}</Badge>}
      />
      <section aria-label={text.detailsTitle}>
        <InsetList items={facts(data)} />
      </section>
      {bookingId && (
        <Button href={`/admin/bookings/${bookingId}`} variant="tonal" className="self-start">
          {text.viewBooking}
        </Button>
      )}
      <EnquiryConversation enquiry={data} />
      <EnquiryPerson enquiry={data} />
      <EnquiryClose enquiry={data} />
    </div>
  )
}
