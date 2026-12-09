'use client'

import { useState } from 'react'
import { SlidersHorizontal } from '@/components/icons'
import Button from '@/components/Button'
import Sheet from '@/components/Sheet'
import { copy } from '@/copy/en'

const text = copy.liveCars.filters
// Set on the element itself: the dialog reads the attribute when it opens.
const focusHere = (node) => node?.setAttribute('autofocus', '')

/**
 * On a phone and tablet the filters rise over the results, so the cars stay in view behind. Applying them
 * goes back to the cars.
 */
export default function FilterSheet({ children }) {
  const [isOpen, setIsOpen] = useState(false)
  const close = () => setIsOpen(false)
  return (
    <div className="lg:hidden">
      <Button variant="tonal" isFullWidth aria-haspopup="dialog" onClick={() => setIsOpen(true)}>
        <SlidersHorizontal size={18} aria-hidden="true" />
        {text.title}
      </Button>
      <Sheet isOpen={isOpen} onClose={close} title={text.title}>
        {/* Takes the focus first, so opening the sheet does not raise the phone's keyboard over the filters. */}
        <div ref={focusHere} tabIndex={-1} />
        <div onSubmit={close}>{children}</div>
      </Sheet>
    </div>
  )
}
