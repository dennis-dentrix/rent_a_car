// Values the API and the web app must agree on.
export const BOOKING_STATUSES = [
  'quoted',
  'pending_payment',
  'confirmed',
  'ready',
  'active',
  'returned',
  'closed',
  'cancelled',
  'expired',
  'requested',
  'declined',
]

// A booking in one of these is over, whichever way it went.
export const OVER_STATUSES = ['returned', 'closed', 'cancelled', 'declined', 'expired']

// How the public car list can be ordered. Price is the car's daily price.
export const VEHICLE_SORTS = ['price_low', 'price_high', 'newest']
export const DRIVER_CHOICES = ['self_drive', 'chauffeur_driven']

// How many cars a visitor can keep saved on a device, and so ask for by id at once.
export const MAX_SAVED_CARS = 40

// Why a renter cancels, in the words the renter picks and the company reads.
export const CANCEL_REASONS = {
  plans_changed: 'My plans changed',
  found_another: 'I found another car',
  wrong_dates: 'I chose the wrong dates',
  company_asked: 'The company asked me to cancel',
  other: 'Another reason',
}
// A booking its renter may still cancel: nothing past the car being collected.
export const CANCELLABLE_STATUSES = ['pending_payment', 'requested', 'confirmed', 'ready']

// Cursor pagination (docs/api-spec.md section 1).
export const DEFAULT_LIMIT = 20
export const MAX_LIMIT = 100

// Moving a booking to one of these needs a note saying why (for example the M-PESA reference when a
// deposit was received outside the system).
export const NOTE_REQUIRED_STATUSES = ['confirmed', 'cancelled', 'expired']

// Roles an admin can give to a team member.
export const STAFF_ROLES = ['staff', 'admin']

// Uploaded files: JPG, PNG, or PDF, up to 10 MB each (pack section 7).
export const DOCUMENT_CONTENT_TYPES = ['image/jpeg', 'image/png', 'application/pdf']
export const MAX_FILE_BYTES = 10 * 1024 * 1024
// How many files one choice may add to a document (two sides of a card, the pages of a letter).
export const MAX_DOCUMENT_FILES = 5

// Documents a customer uploads themselves, and the ones staff can also add (a scanned signed agreement).
export const CUSTOMER_DOCUMENT_TYPES = ['national_id', 'driving_licence']
export const STAFF_DOCUMENT_TYPES = [...CUSTOMER_DOCUMENT_TYPES, 'agreement']

// Images in a blog or guide: JPEG, PNG, or WebP up to 5 MB. Never SVG, which can carry scripts.
export const BLOG_IMAGE_CONTENT_TYPES = ['image/jpeg', 'image/png', 'image/webp']
export const MAX_BLOG_IMAGE_BYTES = 5 * 1024 * 1024
// The pictures a visitor can report: a car photo and a company logo, named by where they are stored.
export const REPORTABLE_PICTURE_PATH =
  /^(vehicles|logos)\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\/[^/]+$/
export const PICTURE_REPORT_REASONS = ['offensive', 'misleading', 'personal_information', 'other']

// A profile picture: the same picture types as a guide's, but a smaller file.
export const MAX_AVATAR_BYTES = 2 * 1024 * 1024

export const MAX_VEHICLE_PHOTOS = 8
export const MAX_VEHICLE_PHOTO_BYTES = 5 * 1024 * 1024

export const CROSS_BORDER_RULES = ['not_allowed', 'with_permission', 'allowed']
export const FUEL_POLICIES = ['same_level', 'full_to_full', 'prepaid']

export const TRANSMISSIONS = ['automatic', 'manual']
export const FUEL_TYPES = ['petrol', 'diesel', 'hybrid', 'electric']
export const DRIVE_TYPES = ['two_wheel', 'four_wheel', 'all_wheel']
export const CHAUFFEUR_OPTIONS = ['self_drive', 'chauffeur', 'both']

// What is looked at before a car is handed over and when it comes back. Each is marked fine or not.
export const INSPECTION_CHECKS = [
  'bodywork',
  'windscreen',
  'lights',
  'tyres',
  'spare_wheel',
  'tools',
  'interior',
  'documents',
]
export const MIN_INSPECTION_PHOTOS = 4
/** The words for each check, on the screens and in the sealed report alike. */
export const INSPECTION_CHECK_LABELS = {
  bodywork: 'Bodywork',
  windscreen: 'Windscreen and windows',
  lights: 'Lights',
  tyres: 'Tyres',
  spare_wheel: 'Spare wheel',
  tools: 'Jack and tools',
  interior: 'Interior',
  documents: 'Insurance and documents',
}

/** A report's checks in the order they are asked. A database returns them in an order of its own. */
export const orderedChecks = (checklist = {}) => {
  const rank = (check) => INSPECTION_CHECKS.indexOf(check) + 1 || INSPECTION_CHECKS.length + 1
  return Object.entries(checklist ?? {}).sort(([a], [b]) => rank(a) - rank(b))
}

// How a renter pays the company at handover.
/** A booking's two inspection reports, in the order they are made. */
export const HANDOVER_TYPES = ['pickup', 'return']

export const HANDOVER_PAYMENT_METHODS = ['cash', 'mpesa', 'bank']

// Whether a booking of a car is confirmed at once, or waits for its company to accept it.
export const BOOKING_MODES = ['instant', 'request']

// Digits in an emailed sign-up code. Must match `otp_length` in supabase/config.toml and the hosted project.
export const EMAIL_CODE_LENGTH = 8

// What a rental company must give before it can be approved: its rental agreement is headed with these. A logo is
// printed when there is one, and is not required.
const COMPANY_LEGAL_FIELDS = {
  registration_number: 'registration number',
  kra_pin: 'KRA PIN',
  address: 'address',
  phone: 'phone number',
  email: 'email',
}

/** The names of the required details a company has not given. */
export const missingCompanyDetails = (company) =>
  Object.entries(COMPANY_LEGAL_FIELDS)
    .filter(([field]) => !company[field]?.trim())
    .map(([, name]) => name)

/**
 * The version of the terms and conditions a person accepts at sign-up: the date they last changed. Raise it when
 * copy/terms.js changes, so each acceptance says which wording it was for.
 */
export const TERMS_VERSION = '2026-12-03'
