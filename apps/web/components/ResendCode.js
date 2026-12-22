'use client'

import HiddenFields from '@/components/HiddenFields'
import { copy } from '@/copy/en'
import SubmitButton from '@/components/SubmitButton'
import { secondsLeft } from '@/lib/auth/resend'
import { useFormAction } from '@/lib/use-form-action'
import { useEffect, useState } from 'react'

/**
 * "Send it again", available once `cooldown` seconds have passed since the last one went out (one has just been sent
 * when this appears). `action` is the server action that sends it, given what is in `hidden`; `kind` names where its
 * words are in copy.auth ({ resend, resendIn(seconds), resent }), a name and not the words themselves, because words
 * with functions in them cannot be handed from a server page to this component. The button says why it is waiting,
 * and the answer is read out politely, since it appears away from the button.
 */
export default function ResendCode({ action, kind, cooldown, hidden = {} }) {
  const labels = copy.auth[kind]
  const [sentAt, setSentAt] = useState(null)
  const [now, setNow] = useState(0)
  const [state, run] = useFormAction(async (_previous, formData) => {
    const result = await action(formData)
    if (result.status === 'sent') {
      setSentAt(Date.now())
      setNow(Date.now())
    }
    return result
  }, null)

  // The clock starts here, not while the page is built on the server, so the two never disagree.
  useEffect(() => {
    const start = Date.now()
    setSentAt((earlier) => earlier ?? start)
    setNow(start)
    const timer = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(timer)
  }, [])

  const left = sentAt === null ? cooldown : secondsLeft(sentAt, now, cooldown)
  return (
    <form action={run} className="flex flex-col items-center gap-1">
      <HiddenFields values={hidden} />
      <SubmitButton variant="plain" size="compact" disabled={left > 0} isFullWidth={false}>
        {left > 0 ? labels.resendIn(left) : labels.resend}
      </SubmitButton>
      <p aria-live="polite" className="min-h-5 text-footnote text-label-2">
        {state?.error ?? (state?.status === 'sent' ? labels.resent : '')}
      </p>
    </form>
  )
}
