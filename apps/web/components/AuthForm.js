'use client'

import { useFormAction } from '@/lib/use-form-action'
import { useEffect, useEffectEvent, useRef } from 'react'
import Alert from '@/components/Alert'
import Confirmed from '@/components/Confirmed'
import HiddenFields from '@/components/HiddenFields'
import TextField from '@/components/Field'
import TermsField from '@/components/TermsField'
import PasswordField from '@/components/PasswordField'
import ResendCode from '@/components/ResendCode'
import SubmitButton from '@/components/SubmitButton'

// A code: large and spaced out, sent by itself when the last digit goes in.
const codeProps = (length) => ({
  autoFocus: true,
  className: 'text-center text-title-2 tracking-[0.4em]',
  onChange: (event) => {
    const { form, value } = event.target
    if (value.replace(/\s/g, '').length === length) form.requestSubmit()
  },
})

// The kinds that are drawn by something other than the plain field.
const OWN_FIELDS = { password: PasswordField, consent: TermsField }

function FieldList({ fields, state, initial }) {
  return fields.map(({ type, codeLength, ...field }) => {
    const Field = OWN_FIELDS[type] ?? TextField
    return (
      <Field
        key={field.name}
        {...(OWN_FIELDS[type] ? {} : { type })}
        {...(codeLength ? codeProps(codeLength) : {})}
        defaultValue={state?.values?.[field.name] ?? initial[field.name]}
        error={state?.errors?.[field.name]}
        required
        {...field}
      />
    )
  })
}

/** What follows each answer: focus on the first thing to fix, and the caller told once when something was saved. */
function useAnswerEffects(state, formRef, onSaved) {
  // Runs once per answer, however often the caller draws the form again with a new function.
  const handleSaved = useEffectEvent(() => onSaved?.(state))
  useEffect(() => {
    if (state?.status === 'saved') handleSaved()
  }, [state])
  // After a refused submit, take the person to the first thing to fix, so the error is seen, not hunted for.
  useEffect(() => {
    if (state?.errors) formRef.current?.querySelector('[aria-invalid=true]')?.focus()
  }, [state, formRef])
}

/**
 * One form for every step of signing in and for the Settings page. `fields` say what to ask (see lib/auth/fields.js),
 * `hidden` are values to send along (where to go next), and `action` is the server action that checks them. It answers
 * with { error } for the whole form, { errors } for single fields, { values } to put back what was typed (never a
 * password), { status: 'sent' }, which swaps the form for `sent` (a message about an email on its way, and when it has
 * `resend` ({ action, kind, cooldown }) a button to send it again, given the answer's `email`), or
 * { status: 'saved' }, which keeps the form and shows `saved` under it. `initial` is what the fields start with;
 * `onSaved` runs after a save, with the answer.
 */
export default function AuthForm({
  action,
  fields,
  hidden = {},
  submitLabel,
  sent,
  initial = {},
  saved,
  onSaved,
  isBlocked = false,
  children,
}) {
  const [state, run] = useFormAction(action, null)
  const formRef = useRef(null)
  useAnswerEffects(state, formRef, onSaved)
  if (state?.status === 'sent' && sent) {
    return (
      <>
        <Alert tone="success" title={sent.title}>
          {sent.text}
        </Alert>
        {sent.resend && <ResendCode {...sent.resend} hidden={{ email: state.email }} />}
      </>
    )
  }
  return (
    <form ref={formRef} action={run} className="flex flex-col gap-4">
      <HiddenFields values={hidden} />
      {state?.error && <Alert tone="error" title={state.error} />}
      <FieldList fields={fields} state={state} initial={initial} />
      {children}
      <SubmitButton disabled={isBlocked}>{submitLabel}</SubmitButton>
      {saved && state?.status === 'saved' && <Confirmed>{saved}</Confirmed>}
    </form>
  )
}
