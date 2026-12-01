'use client'

import { useRef, useState } from 'react'
import { cancelBookingAction } from '@/app/(site)/book/actions'
import Alert from '@/components/Alert'
import Button from '@/components/Button'
import CancelFields from '@/components/CancelFields'
import Expander from '@/components/Expander'
import HiddenFields from '@/components/HiddenFields'
import SubmitButton from '@/components/SubmitButton'
import { copy } from '@/copy/en'
import { cx } from '@/lib/cx'
import { useFormAction } from '@/lib/use-form-action'

const text = copy.cancellation

function CancelForm({ bookingId, preview, onKeep }) {
  const [state, run] = useFormAction(cancelBookingAction, null)
  return (
    <form action={run} className="flex flex-col gap-4 px-4 pb-4">
      <HiddenFields values={{ booking_id: bookingId }} />
      {state?.error && <Alert tone="error" title={state.error} />}
      <CancelFields preview={preview} values={state?.values} />
      <div className="flex flex-col gap-2 md:flex-row">
        <SubmitButton variant="destructive" className="md:w-auto">
          {text.confirm}
        </SubmitButton>
        <Button variant="plain" onClick={onKeep}>
          {text.keep}
        </Button>
      </div>
    </form>
  )
}

// The one control that opens the panel and then heads it.
function Trigger({ isOpen, isRequest, onToggle }) {
  const closed = isRequest ? text.withdraw : text.open
  return (
    <button
      type="button"
      aria-expanded={isOpen}
      onClick={onToggle}
      className={cx(
        'state-layer flex min-h-control w-full items-center rounded-control px-4 text-left font-semibold',
        isOpen ? 'text-headline' : 'text-body text-error',
      )}
    >
      {isOpen ? text.title : closed}
    </button>
  )
}

/**
 * Cancelling, tucked behind one quiet button so it is never pressed by accident. The button grows into the form, and
 * the rest of the page steps back while it is open. `preview` is the server's word on what cancelling now would mean;
 * nothing shows when the booking can no longer be cancelled.
 */
export default function CancelBooking({ bookingId, preview }) {
  const [isOpen, setIsOpen] = useState(false)
  const ref = useRef(null)
  if (!preview?.can_cancel) return null
  // Once it has grown, all of it is brought into view.
  const show = () => isOpen && ref.current.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
  return (
    <section
      ref={ref}
      data-focus={isOpen}
      onTransitionEnd={show}
      className={cx(
        'scroll-mb-24 rounded-panel border transition-colors duration-slow',
        isOpen ? 'border-separator bg-surface shadow-2' : 'border-transparent',
      )}
    >
      <Trigger
        isOpen={isOpen}
        isRequest={preview.status === 'requested'}
        onToggle={() => setIsOpen((open) => !open)}
      />
      <Expander isOpen={isOpen}>
        <CancelForm bookingId={bookingId} preview={preview} onKeep={() => setIsOpen(false)} />
      </Expander>
    </section>
  )
}
