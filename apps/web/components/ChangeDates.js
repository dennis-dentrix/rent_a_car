'use client'

import { formatMoney } from '@fika/shared'
import { priceDatesAction, applyDatesAction } from '@/app/console/hire-actions'
import Alert from '@/components/Alert'
import TextField from '@/components/Field'
import FieldPair from '@/components/FieldPair'
import HiddenFields from '@/components/HiddenFields'
import Panel from '@/components/Panel'
import SubmitButton from '@/components/SubmitButton'
import { copy } from '@/copy/en'
import { momentText } from '@/lib/admin-format'
import { useFormAction } from '@/lib/use-form-action'

const text = copy.hire.dates

// The price the server gave for the new dates, with the dates it was given for, and the button that applies it.
function NewPrice({ bookingId, quote }) {
  const [state, run] = useFormAction(applyDatesAction, null)
  if (state?.status === 'done') return <Alert tone="success" title={text.changed} />
  return (
    <form action={run} className="flex flex-col gap-3 rounded-card bg-bg-grouped p-4">
      <HiddenFields values={{ id: bookingId, quote_id: quote.quote_id }} />
      {state?.error && <Alert tone="error" title={state.error} />}
      <p className="num text-callout">
        {momentText(quote.start_at)} → {momentText(quote.end_at)}
      </p>
      <p className="text-headline">{text.total(formatMoney(quote.total_kes))}</p>
      {quote.security_deposit_kes > 0 && (
        <p className="text-callout text-label-2">
          {text.deposit(formatMoney(quote.security_deposit_kes))}
        </p>
      )}
      <SubmitButton>{text.apply}</SubmitButton>
    </form>
  )
}

/** New dates the renter asked for: see the new price, then change the booking. */
export default function ChangeDates({ bookingId, hasChanged }) {
  const [state, run] = useFormAction(priceDatesAction, null)
  return (
    <Panel isCollapsible isDone title={text.title} hint={hasChanged ? text.used : text.hint}>
      <div className="flex flex-col gap-3">
        {!hasChanged && (
          <form action={run} className="flex flex-col gap-3">
            <HiddenFields values={{ id: bookingId }} />
            {state?.error && <Alert tone="error" title={state.error} />}
            <FieldPair>
              <TextField label={text.pickup} name="start_at" type="datetime-local" required />
              <TextField label={text.return} name="end_at" type="datetime-local" required />
            </FieldPair>
            <SubmitButton variant="tonal">{text.price}</SubmitButton>
          </form>
        )}
        {state?.quote && (
          <NewPrice key={state.quote.quote_id} bookingId={bookingId} quote={state.quote} />
        )}
      </div>
    </Panel>
  )
}
