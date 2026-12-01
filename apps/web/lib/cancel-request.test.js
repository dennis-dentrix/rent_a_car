import { describe, expect, it } from 'vitest'
import { cancelRequest } from './cancel-request.js'

const form = (fields) => {
  const data = new FormData()
  Object.entries(fields).forEach(([name, value]) => data.set(name, value))
  return data
}

describe('a renter’s cancel form', () => {
  it('sends the reason, the note, and the late tick', () => {
    const sent = cancelRequest(
      form({ reason_code: 'wrong_dates', note: ' Sorry ', is_late: 'true', acknowledged: 'on' }),
    )
    expect(sent.body).toEqual({
      reason_code: 'wrong_dates',
      note: 'Sorry',
      acknowledged_no_refund: true,
    })
  })

  it.each([
    ['no reason', {}, 'Choose a reason.'],
    ['another reason unsaid', { reason_code: 'other' }, 'Say what the reason is.'],
    [
      'a late one unticked',
      { reason_code: 'plans_changed', is_late: 'true' },
      'Tick the box to confirm a late cancellation.',
    ],
  ])('asks to fix %s', (_name, fields, error) => {
    expect(cancelRequest(form(fields))).toMatchObject({ error })
  })
})
