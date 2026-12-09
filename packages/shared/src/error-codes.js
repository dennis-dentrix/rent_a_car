import { brand } from './brand.js'

// Error codes and HTTP statuses from docs/api-spec.md section 3. One source for API and UI.
export const ERROR_CODES = {
  VALIDATION_FAILED: { status: 400, message: 'Some details are not valid.' },
  UNAUTHENTICATED: { status: 401, message: 'Please sign in to continue.' },
  FORBIDDEN: { status: 403, message: 'You do not have access to this.' },
  REVIEW_NOT_ALLOWED: { status: 422, message: 'You can rate a hire once the car is back.' },
  MILEAGE_LOWER: {
    status: 422,
    message: 'That is lower than the last reading. Add a note saying why.',
  },
  VEHICLE_HAS_OPEN_BOOKINGS: {
    status: 422,
    message: 'This car has bookings that are not finished. Finish or cancel them first.',
  },
  NOT_FOUND: { status: 404, message: 'We could not find that.' },
  CONFLICT: { status: 409, message: 'This request conflicts with an earlier one.' },
  BOOKING_OVERLAP: { status: 409, message: 'This vehicle is booked for those dates.' },
  UNDER_MINIMUM_AGE: {
    status: 422,
    message: 'You are younger than the minimum age for this car.',
  },
  QUOTE_EXPIRED: { status: 422, message: 'This quote has expired. Please request a new one.' },
  INVALID_STATUS_TRANSITION: {
    status: 422,
    message: 'That change is not allowed from the current status.',
  },
  DOCUMENTS_NOT_VERIFIED: { status: 422, message: 'Documents must be verified first.' },
  INSPECTION_REQUIRED: { status: 422, message: 'An inspection report is needed first.' },
  INSPECTION_EXISTS: {
    status: 409,
    message: 'This report is already recorded for the booking. Open it from the booking page.',
  },
  EMAIL_NOT_SENT: {
    status: 502,
    message: 'The email could not be sent. Try again in a few minutes.',
  },
  INSPECTION_SIGNED: {
    status: 409,
    message: 'Both sides have signed this report, so it cannot be changed.',
  },
  INSPECTION_UNSIGNED: {
    status: 422,
    message: 'The company and the renter must both sign the pickup report first.',
  },
  PAYMENT_FAILED: { status: 422, message: 'The payment was not completed.' },
  APPROVAL_REQUIRED: { status: 422, message: 'This amount needs approval first.' },
  TEAM_FULL: {
    status: 422,
    message: `Your team is full. Ask ${brand.name} to raise the limit.`,
  },
  RATE_LIMITED: { status: 429, message: 'Too many requests. Please try again shortly.' },
  INTERNAL_ERROR: { status: 500, message: 'Something went wrong on our side.' },
}
