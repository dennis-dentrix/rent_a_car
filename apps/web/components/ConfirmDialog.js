'use client'

import Button from '@/components/Button'
import Dialog from '@/components/Dialog'

/**
 * Asks before something that cannot be undone. `words` are { title, text, yes, no }: the question, what will happen,
 * and two answers that each say what they do. `children` is the "yes" button; "no" is always a safe way out.
 */
export default function ConfirmDialog({ isOpen, onClose, words, children }) {
  return (
    <Dialog
      isOpen={isOpen}
      onClose={onClose}
      title={words.title}
      description={words.text}
      actions={[
        <span key="yes" className="flex flex-col">
          {children}
        </span>,
        <Button key="no" variant="tonal" onClick={onClose}>
          {words.no}
        </Button>,
      ]}
    />
  )
}
