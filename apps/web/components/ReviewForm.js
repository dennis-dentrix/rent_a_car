'use client'

import { Star } from '@/components/icons'
import { reviewAction } from '@/app/(site)/book/actions'
import Alert from '@/components/Alert'
import HiddenFields from '@/components/HiddenFields'
import SubmitButton from '@/components/SubmitButton'
import TextArea from '@/components/TextArea'
import { copy } from '@/copy/en'
import { useFormAction } from '@/lib/use-form-action'

const text = copy.reviews

// Five radio buttons drawn as stars: each star up to the chosen one is filled.
function StarChoice() {
  return (
    <fieldset className="flex flex-col gap-1">
      <legend className="text-callout font-semibold">{text.choose}</legend>
      <div className="flex flex-row-reverse justify-end">
        {[5, 4, 3, 2, 1].map((n) => (
          <label
            key={n}
            className="peer flex min-h-touch min-w-touch cursor-pointer items-center justify-center text-label-3 peer-hover:text-mark-pin peer-has-[:checked]:text-mark-pin has-[:checked]:text-mark-pin has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-accent hover:text-mark-pin"
          >
            <input type="radio" name="rating" value={n} className="sr-only" required />
            <Star size={28} aria-hidden="true" />
            <span className="sr-only">{text.star(n)}</span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}

/** The renter rates the car once it is back. */
export default function ReviewForm({ bookingId }) {
  const [state, run] = useFormAction(reviewAction, null)
  return (
    <form
      action={run}
      className="flex flex-col gap-3 rounded-panel border border-separator bg-surface p-4"
    >
      <h2 className="text-headline">{text.rateTitle}</h2>
      <p className="text-footnote text-label-2">{text.rateHint}</p>
      <HiddenFields values={{ booking_id: bookingId }} />
      {state?.error && <Alert tone="error" title={state.error} />}
      <StarChoice />
      <TextArea
        label={text.comment}
        name="comment"
        maxLength={500}
        rows={3}
        defaultValue={state?.values?.comment}
      />
      <SubmitButton isFullWidth={false}>{text.submit}</SubmitButton>
    </form>
  )
}
