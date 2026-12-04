import { brand } from '@fika/shared'
import { unwrap, withServiceRole } from '../lib/supabase.js'
import { AGREEMENT_VERSION } from './agreement-terms.js'

const BOOKING_COLUMNS =
  'id, reference, status, start_at, end_at, handover_type, total_kes, deposit_kes, security_deposit_kes, ' +
  'balance_kes, customer_id, vehicle_id, class_id, operator_id, pickup_location_id, pickup_place, terms'
const RULE_KEYS = ['late_return_grace_minutes', 'cancellation_window_hours', 'minimum_age']

const one = (query) => query.maybeSingle().then(unwrap)

/** The company's newest signature of the current wording, or null. */
export const standingSignature = (db, operatorId, columns) =>
  one(
    db
      .from('operator_signatures')
      .select(columns)
      .eq('operator_id', operatorId)
      .eq('terms_version', AGREEMENT_VERSION)
      .order('signed_at', { ascending: false })
      .order('id', { ascending: false })
      .limit(1),
  )

const loadRules = async (admin) => {
  const settings = unwrap(await admin.from('settings').select('key, value').in('key', RULE_KEYS))
  const rule = (key) => settings.find((row) => row.key === key).value
  return {
    grace_minutes: rule('late_return_grace_minutes'),
    cancellation_window_hours: rule('cancellation_window_hours'),
    minimum_age: rule('minimum_age'),
  }
}

/** What the standard wording needs about one company. */
export const loadWordingFacts = (operatorId) =>
  withServiceRole('agreement_wording', async (admin) => {
    const [{ lessor }, rules] = await Promise.all([
      loadLessor(admin, { operator_id: operatorId }),
      loadRules(admin),
    ])
    return { lessor, rules }
  })

const COMPANY_COLUMNS =
  'business_name, registration_number, kra_pin, address, phone, email, logo_path'

// The company that lets the car, as its agreement is headed. A booking with no rental company is one of the
// platform's own cars.
async function loadLessor(admin, { operator_id: id }) {
  if (!id) return { lessor: brand.legalName, company: null }
  const { business_name: lessor, ...company } = await one(
    admin.from('operators').select(COMPANY_COLUMNS).eq('id', id),
  )
  return { lessor, company }
}

async function pickupPlace(admin, booking, lessor) {
  if (booking.handover_type === 'delivery') {
    const delivery = await one(
      admin.from('deliveries').select('address').eq('booking_id', booking.id),
    )
    return `Delivery to ${delivery?.address ?? 'the address given'}`
  }
  if (booking.pickup_place) return booking.pickup_place
  if (!booking.pickup_location_id) return `${lessor} office`
  const place = await one(
    admin.from('locations').select('name, address').eq('id', booking.pickup_location_id),
  )
  return `${place.name}, ${place.address}`
}

const describeVehicle = (vehicle, klass) => ({
  class_name: klass.name,
  description:
    [vehicle?.make, vehicle?.model, vehicle?.year].filter(Boolean).join(' ') || klass.name,
  registration: vehicle?.registration ?? 'to be confirmed at handover',
})

const bookingFacts = (booking, pickup) => ({
  reference: booking.reference,
  status: booking.status,
  start_at: booking.start_at,
  end_at: booking.end_at,
  handover_type: booking.handover_type,
  pickup_place: pickup,
  total_kes: booking.total_kes,
  deposit_kes: booking.deposit_kes,
  security_deposit_kes: booking.security_deposit_kes,
  balance_kes: booking.balance_kes,
  terms: booking.terms,
})

/**
 * Everything the agreement says about a booking, read with the service role because customers cannot read vehicles
 * or settings. Only the facts that go into the agreement are returned, and the caller has already checked that the
 * caller may see this booking. Nothing here changes between two reads unless the booking or settings change.
 */
export async function loadAgreementFacts(bookingId) {
  return withServiceRole('agreement_facts', async (admin) => {
    const booking = await one(admin.from('bookings').select(BOOKING_COLUMNS).eq('id', bookingId))
    const { lessor, company } = await loadLessor(admin, booking)
    const [customer, vehicle, klass, pickup, rules, companySignature] = await Promise.all([
      one(admin.from('profiles').select('full_name, email, phone').eq('id', booking.customer_id)),
      booking.vehicle_id
        ? one(
            admin
              .from('vehicles')
              .select('make, model, year, registration')
              .eq('id', booking.vehicle_id),
          )
        : null,
      one(admin.from('vehicle_classes').select('name').eq('id', booking.class_id)),
      pickupPlace(admin, booking, lessor),
      loadRules(admin),
      booking.operator_id &&
        standingSignature(admin, booking.operator_id, 'id, signed_name, signed_at, drawing'),
    ])
    return {
      lessor,
      company,
      booking: bookingFacts(booking, pickup),
      customer,
      vehicle: describeVehicle(vehicle, klass),
      rules,
      companySignature,
    }
  })
}
