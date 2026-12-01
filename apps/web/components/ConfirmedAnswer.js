'use client'

import { useState } from 'react'
import Button from '@/components/Button'
import ConfirmDialog from '@/components/ConfirmDialog'
import SubmitButton from '@/components/SubmitButton'

/**
 * An answer in a form that cannot be undone: pressing it asks first, and "yes" sends the form. It stays open while the
 * answer travels, and closes when the server has replied (`reply` changes), so a refusal is seen on the page.
 */
export default function ConfirmedAnswer({ answer, name, reply }) {
  const [askedAt, setAskedAt] = useState(null)
  const close = () => setAskedAt(null)
  return (
    <>
      <Button variant={answer.variant} size="compact" onClick={() => setAskedAt({ reply })}>
        {answer.label}
      </Button>
      <ConfirmDialog
        isOpen={askedAt !== null && askedAt.reply === reply}
        onClose={close}
        words={answer.confirm}
      >
        <SubmitButton name={name} value={answer.value} variant="destructive">
          {answer.confirm.yes}
        </SubmitButton>
      </ConfirmDialog>
    </>
  )
}
