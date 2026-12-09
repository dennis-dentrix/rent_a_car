import { addReadingAction } from '@/app/admin/car-actions'
import AuthForm from '@/components/AuthForm'
import InsetList from '@/components/InsetList'
import Panel from '@/components/Panel'
import { copy } from '@/copy/en'
import { momentText } from '@/lib/admin-format'

const text = copy.adminFleet.mileage

const FIELDS = [
  { name: 'km', label: text.km, type: 'number', inputMode: 'numeric', min: 0 },
  { name: 'note', label: text.note, required: false, maxLength: 500 },
]

const rows = (readings) =>
  readings.map((reading) => ({
    id: reading.id,
    title: text.reading(reading.km),
    detail: [text.sources[reading.source], momentText(reading.created_at), reading.note]
      .filter(Boolean)
      .join(' · '),
    ...(reading.booking_id ? { href: `/console/bookings/${reading.booking_id}` } : {}),
  }))

/**
 * A car's mileage: the figure now, a way to add a reading, and where each one came from. Readings from pickup and
 * return arrive on their own.
 */
export default function Mileage({ car, current, readings }) {
  const items = rows(readings)
  // Bookings open in the company's console only.
  const shown = car.scope === 'console' ? items : items.map(({ href, ...item }) => item)
  return (
    <Panel title={text.title} hint={text.hint}>
      <div className="flex flex-col gap-4">
        <p className="num text-title-2">
          {current === null ? text.unknown : text.reading(current)}
        </p>
        {!car.isViewOnly && (
          <AuthForm
            action={addReadingAction}
            fields={FIELDS}
            hidden={{ scope: car.scope, vehicle_id: car.vehicleId }}
            submitLabel={text.add}
            saved={text.saved}
          />
        )}
        {shown.length > 0 && <InsetList items={shown} />}
      </div>
    </Panel>
  )
}
