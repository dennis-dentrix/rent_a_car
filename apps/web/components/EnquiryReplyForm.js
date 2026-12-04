'use client'

import { enquiryReplyAction } from '@/app/admin/actions'
import Alert from '@/components/Alert'
import SubmitButton from '@/components/SubmitButton'
import TextArea from '@/components/TextArea'
import { copy } from '@/copy/en'
import { useFormAction } from '@/lib/use-form-action'

const text = copy.admin.enquiries

/** Writes back to the person. The field clears once the reply is saved (`sentCount` rises) and keeps it if refused. */
export default function EnquiryReplyForm({ id, sentCount }) {
  const [state, run] = useFormAction(enquiryReplyAction, null)
  return (
    <form key={sentCount} action={run} className="flex flex-col gap-3">
      <input type="hidden" name="id" value={id} />
      {state?.error && <Alert tone="error" title={state.error} />}
      {state?.status === 'done' && <Alert tone="success" title={text.replied} />}
      <TextArea
        label={text.replyLabel}
        helper={text.replyHint}
        name="body"
        maxLength={2000}
        defaultValue={state?.values?.body}
      />
      <SubmitButton isFullWidth={false}>{text.reply}</SubmitButton>
    </form>
  )
}
