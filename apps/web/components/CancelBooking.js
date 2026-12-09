'use client'

import { useRef, useState } from 'react'
import { X } from '@/components/icons'
import { cancelBookingAction } from '@/app/(site)/book/actions'
import Alert from '@/components/Alert'
import Button from '@/components/Button'
import CancelFields from '@/components/CancelFields'
import Expander from '@/components/Expander'
import HiddenFields from '@/components/HiddenFields'
import IconButton from '@/components/IconButton'
import SubmitButton from '@/components/SubmitButton'
import { copy } from '@/copy/en'
import { cx } from '@/lib/cx'
import { useFormAction } from '@/lib/use-form-action'

const text = copy.cancellation
// A request the company has not answered is withdrawn; anything else is cancelled.
const wordsFor = (preview) => (preview.status === 'requested' ? text.request : text.booking)

// The two answers sit well apart, and the safe one is nearest the thumb on a phone.
function Choices({ words, onKeep }) {
  return (
    <div className="flex flex-col gap-6 pt-2 md:flex-row md:justify-between">
      <SubmitButton variant="destructive" className="md:w-auto">
        {words.confirm}
      </SubmitButton>
      <Button variant="tonal" onClick={onKeep}>
        {words.keep}
      </Button>
    </div>
  )
}

function CancelForm({ booking, preview, onKeep }) {
  const [state, run] = useFormAction(cancelBookingAction, null)
  const words = wordsFor(preview)
  return (
    <form action={run} className="flex flex-col gap-4 px-4 pb-4">
      <HiddenFields values={{ booking_id: booking.id }} />
      {state?.error && <Alert tone="error" title={state.error} />}
      <CancelFields booking={booking} preview={preview} words={words} values={state?.values} />
      <Choices words={words} onKeep={onKeep} />
    </form>
  )
}

// The one control that opens the panel and then heads it, with a plain way out beside it.
function Head({ words, isOpen, onToggle, onClose }) {
  return (
    <div className="flex items-center gap-2 pr-2">
      <button
        type="button"
        aria-expanded={isOpen}
        onClick={onToggle}
        className={cx(
          'state-layer flex min-h-control flex-1 items-center rounded-control px-4 text-left font-semibold',
          isOpen ? 'text-headline' : 'text-body text-error',
        )}
      >
        {isOpen ? words.title : words.open}
      </button>
      {isOpen && (
        <IconButton label={text.close} onClick={onClose}>
          <X size={20} aria-hidden="true" />
        </IconButton>
      )}
    </div>
  )
}

// Whether the panel is open, and the ways to change that. Backing out puts the keyboard where it started.
function usePanel() {
  const [isOpen, setIsOpen] = useState(false)
  const ref = useRef(null)
  const close = () => {
    setIsOpen(false)
    ref.current.querySelector('[aria-expanded]').focus()
  }
  return {
    ref,
    isOpen,
    close,
    toggle: () => setIsOpen((open) => !open),
    onKeyDown: (event) => event.key === 'Escape' && isOpen && close(),
    // Once it has grown, its top is brought into view, so the question and the way out are never off screen.
    onTransitionEnd: () =>
      isOpen && ref.current.scrollIntoView({ block: 'start', behavior: 'smooth' }),
  }
}

/**
 * Cancelling, tucked behind one quiet button so it is never pressed by accident. The button grows into the form, and
 * the rest of the page steps back while it is open. `preview` is the server's word on what cancelling now would mean;
 * nothing shows when the booking can no longer be cancelled.
 */
export default function CancelBooking({ booking, preview }) {
  const { ref, isOpen, close, toggle, ...events } = usePanel()
  if (!preview?.can_cancel) return null
  return (
    <section
      ref={ref}
      data-focus={isOpen}
      {...events}
      className={cx(
        'scroll-mt-24 rounded-panel border transition-colors duration-slow',
        isOpen ? 'border-separator bg-surface shadow-2' : 'border-transparent',
      )}
    >
      <Head words={wordsFor(preview)} isOpen={isOpen} onToggle={toggle} onClose={close} />
      <Expander isOpen={isOpen}>
        <CancelForm booking={booking} preview={preview} onKeep={close} />
      </Expander>
    </section>
  )
}
