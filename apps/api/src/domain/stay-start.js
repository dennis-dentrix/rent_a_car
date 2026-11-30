import { fieldError } from '../lib/errors.js'

/** No price and no availability answer is given for a time that has gone. `field` is the input that sent it. */
export function assertStartNotInPast(field, startAt, now = new Date()) {
  if (new Date(startAt) < now) throw fieldError(field, 'The start time is in the past.')
}
