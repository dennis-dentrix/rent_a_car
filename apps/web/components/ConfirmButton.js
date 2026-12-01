'use client'

import { useState } from 'react'
import Button from '@/components/Button'
import ConfirmDialog from '@/components/ConfirmDialog'

/** A button for something that cannot be undone: it asks first (`words`, see ConfirmDialog), then runs `onYes`. */
export default function ConfirmButton({ words, onYes, children, ...button }) {
  const [isAsking, setIsAsking] = useState(false)
  const close = () => setIsAsking(false)
  const yes = () => {
    close()
    onYes()
  }
  return (
    <>
      <Button {...button} onClick={() => setIsAsking(true)}>
        {children}
      </Button>
      <ConfirmDialog isOpen={isAsking} onClose={close} words={words}>
        <Button variant="destructive" onClick={yes}>
          {words.yes}
        </Button>
      </ConfirmDialog>
    </>
  )
}
