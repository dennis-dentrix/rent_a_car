// How long a person waits before a message can be asked for again. Supabase refuses an earlier request for the same
// kind of email (its default is one a minute for a reset link), so the wait on screen is never shorter than that:
// otherwise the button would open and the answer would be "wait a moment".
export const RESET_RESEND_SECONDS = 60
export const SIGN_UP_RESEND_SECONDS = 30

/**
 * Whole seconds left before `cooldownSeconds` have passed since `sentAt` (both in milliseconds). Worked out from the
 * clock each time, never by counting ticks, so a locked phone or a sleeping tab cannot leave the number behind.
 */
export const secondsLeft = (sentAt, now, cooldownSeconds) =>
  Math.max(0, Math.ceil((sentAt + cooldownSeconds * 1000 - now) / 1000))
