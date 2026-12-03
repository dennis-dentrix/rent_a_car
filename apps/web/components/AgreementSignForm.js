'use client'

import { attempt } from '@/lib/attempt'
import { useState, useTransition } from 'react'
import SignatureFields from '@/components/SignatureFields'

/**
 * Tick, type your name, and draw if you like. The renter and the company sign through this: `action` is the server
 * action for that side, `extra` is whatever else it must send, and `labels` is that side's wording. A refusal is
 * shown in the server's words unless `labels.failed` replaces them.
 */
export default function AgreementSignForm({ action, extra, labels, name }) {
  const [drawing, setDrawing] = useState(null)
  const [problem, setProblem] = useState(null)
  const [isSigning, startSigning] = useTransition()
  const sign = (event) => {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    if (!form.get('accept')) return setProblem(labels.needTick)
    startSigning(async () => {
      const { error } = await attempt(() =>
        action({
          signed_name: form.get('signed_name'),
          accept_terms: true,
          ...extra,
          ...(drawing && { signature_image: drawing }),
        }),
      )
      setProblem(error ? (labels.failed ?? error) : null)
    })
  }
  return (
    <form onSubmit={sign} className="flex flex-col gap-4">
      <label className="flex min-h-touch items-start gap-3 text-body">
        <input type="checkbox" name="accept" className="mt-1 h-5 w-5 accent-primary" />
        {labels.accept}
      </label>
      <SignatureFields
        labels={labels}
        name={name}
        onDraw={setDrawing}
        problem={problem}
        isSigning={isSigning}
      />
    </form>
  )
}
