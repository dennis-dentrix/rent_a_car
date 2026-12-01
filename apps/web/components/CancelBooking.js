'use client'

import { useState } from 'react'
import { cancelBookingAction } from '@/app/(site)/book/actions'
import Alert from '@/components/Alert'
import Button from '@/components/Button'
import CancelFields from '@/components/CancelFields'
import HiddenFields from '@/components/HiddenFields'
import SubmitButton from '@/components/SubmitButton'
import { copy } from '@/copy/en'
import { useFormAction } from '@/lib/use-form-action'

const text = copy.cancellation

function CancelForm({ bookingId, preview, onKeep }) {
  const [state, run] = useFormAction(cancelBookingAction, null)
  return (
    <form
      action={run}
      className="flex flex-col gap-4 rounded-panel border border-separator bg-surface p-4"
    >
      <h2 className="text-headline">{text.title}</h2>
      <HiddenFields values={{ booking_id: bookingId }} />
      {state?.error && <Alert tone="error" title={state.error} />}
      <CancelFields preview={preview} values={state?.values} />
      <div className="flex flex-wrap gap-3">
        <SubmitButton variant="destructive" isFullWidth={false}>
          {text.confirm}
        </SubmitButton>
        <Button type="button" variant="plain" onClick={onKeep}>
          {text.keep}
        </Button>
      </div>
    </form>
  )
}

/**
 * Cancelling, tucked behind one quiet button so it is never pressed by accident. `preview` is the server's word on
 * what cancelling now would mean; nothing shows when the booking can no longer be cancelled.
 */
export default function CancelBooking({ bookingId, preview }) {
  const [isOpen, setIsOpen] = useState(false)
  if (!preview?.can_cancel) return null
  if (isOpen) {
    return <CancelForm bookingId={bookingId} preview={preview} onKeep={() => setIsOpen(false)} />
  }
  return (
    <Button variant="plain" className="self-start text-error" onClick={() => setIsOpen(true)}>
      {preview.status === 'requested' ? text.withdraw : text.open}
    </Button>
  )
}
