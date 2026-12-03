'use client'

import { useState, useTransition } from 'react'
import { PICTURE_REPORT_REASONS } from '@carvo/shared'
import { reportPictureAction } from '@/app/(site)/report-actions'
import Alert from '@/components/Alert'
import Button from '@/components/Button'
import TextField from '@/components/Field'
import Select from '@/components/Select'
import { copy } from '@/copy/en'
import { attempt } from '@/lib/attempt'
import { cx } from '@/lib/cx'

const text = copy.pictureReport
const reasons = PICTURE_REPORT_REASONS.map((value) => ({ value, label: text.reasons[value] }))

function ReportForm({ path, onSent, onCancel }) {
  const [problem, setProblem] = useState(null)
  const [isSending, startSending] = useTransition()
  const send = (event) => {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const details = String(form.get('details')).trim()
    const report = { path, reason: form.get('reason'), ...(details && { details }) }
    startSending(async () => {
      const { error } = await attempt(() => reportPictureAction(report))
      return error ? setProblem(error) : onSent()
    })
  }
  return (
    <form
      onSubmit={send}
      aria-label={text.title}
      className="flex w-72 max-w-full flex-col gap-3 rounded-panel border border-separator bg-surface-raised p-4 text-label shadow-2"
    >
      <Select label={text.reason} name="reason" options={reasons} />
      <TextField label={text.details} name="details" maxLength={500} />
      {problem && <Alert tone="error" title={problem} />}
      <Button type="submit" size="compact" isLoading={isSending}>
        {isSending ? text.sending : text.send}
      </Button>
      <Button type="button" variant="plain" size="compact" onClick={onCancel}>
        {text.cancel}
      </Button>
    </form>
  )
}

/** A quiet button that lets anyone report one public picture. `path` is where the picture is stored. */
export default function ReportPicture({ path, label = text.button, className }) {
  const [step, setStep] = useState('closed')
  if (step === 'sent') return <Alert tone="success" title={text.sent} />
  if (step === 'open') {
    return (
      <ReportForm path={path} onSent={() => setStep('sent')} onCancel={() => setStep('closed')} />
    )
  }
  return (
    <button
      type="button"
      onClick={() => setStep('open')}
      className={cx('min-h-touch rounded-pill px-3 text-footnote underline', className)}
    >
      {label}
    </button>
  )
}
