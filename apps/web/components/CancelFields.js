import { CANCEL_REASONS, formatMoney } from '@carvo/shared'
import Alert from '@/components/Alert'
import TextArea from '@/components/TextArea'
import { copy } from '@/copy/en'

const text = copy.cancellation

function Reasons({ chosen }) {
  return (
    <fieldset className="flex flex-col">
      <legend className="text-callout font-semibold">{text.why}</legend>
      {Object.entries(CANCEL_REASONS).map(([code, label]) => (
        <label key={code} className="flex min-h-touch items-center gap-3 text-body">
          <input
            type="radio"
            name="reason_code"
            value={code}
            defaultChecked={chosen === code}
            className="size-5 accent-primary"
            required
          />
          {label}
        </label>
      ))}
    </fieldset>
  )
}

// What cancelling now means, said before anything is chosen.
function Terms({ preview, isLate }) {
  return (
    <>
      <Alert tone={isLate ? 'warning' : 'info'} title={isLate ? text.late : text.free} />
      {preview.refund_kes > 0 && (
        <p className="text-callout">{text.refund(formatMoney(preview.refund_kes))}</p>
      )}
    </>
  )
}

/** The questions of the cancel form. `values` puts back what was chosen after a refusal. */
export default function CancelFields({ preview, values }) {
  const isLate = preview.policy_window === 'no_refund'
  return (
    <>
      <Terms preview={preview} isLate={isLate} />
      <Reasons chosen={values?.reason_code} />
      <TextArea
        label={text.note}
        name="note"
        maxLength={400}
        rows={3}
        defaultValue={values?.note}
      />
      <input type="hidden" name="is_late" value={String(isLate)} />
      {isLate && (
        <label className="flex min-h-touch items-center gap-3 text-callout">
          <input type="checkbox" name="acknowledged" className="size-5 accent-primary" required />
          {text.acknowledge}
        </label>
      )}
    </>
  )
}
