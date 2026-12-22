import { describe, expect, it } from 'vitest'
import { RESET_RESEND_SECONDS, SIGN_UP_RESEND_SECONDS, secondsLeft } from './resend.js'

const SENT_AT = Date.UTC(2026, 11, 2, 12, 0, 0)

describe('waiting before a message can be sent again', () => {
  it('counts down from the moment the last one was sent', () => {
    expect(secondsLeft(SENT_AT, SENT_AT, 60)).toBe(60)
    expect(secondsLeft(SENT_AT, SENT_AT + 15_000, 60)).toBe(45)
  })

  it('rounds up, so the button never opens before the wait is over', () => {
    expect(secondsLeft(SENT_AT, SENT_AT + 59_100, 60)).toBe(1)
  })

  it('reaches zero and stays there, even when the screen was asleep for longer', () => {
    expect(secondsLeft(SENT_AT, SENT_AT + 60_000, 60)).toBe(0)
    expect(secondsLeft(SENT_AT, SENT_AT + 3_600_000, 60)).toBe(0)
  })

  it('waits at least as long as Supabase does before it accepts another reset email (60 seconds)', () => {
    expect(RESET_RESEND_SECONDS).toBeGreaterThanOrEqual(60)
    expect(SIGN_UP_RESEND_SECONDS).toBe(30)
  })
})
