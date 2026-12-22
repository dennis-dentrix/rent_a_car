'use client'

import { useId, useState } from 'react'
import { Search } from '@/components/icons'
import { copy } from '@/copy/en'
import { cx } from '@/lib/cx'

/**
 * On a phone, the search waits behind one line so the cars are on the first screen. From tablet up it is always open.
 * The form is drawn once either way, so what was typed is kept.
 */
export default function FoldedSearch({ children }) {
  const [isOpen, setIsOpen] = useState(false)
  const id = useId()
  return (
    <div className="flex flex-col gap-3">
      <button
        type="button"
        aria-expanded={isOpen}
        aria-controls={id}
        onClick={() => setIsOpen((open) => !open)}
        className="flex min-h-control items-center gap-3 rounded-pill border border-separator bg-surface px-5 text-left text-callout font-semibold shadow-1 md:hidden"
      >
        <Search size={20} className="shrink-0 text-primary" aria-hidden="true" />
        {copy.liveCars.search.where}
      </button>
      <div id={id} className={cx(isOpen ? 'reveal-down' : 'hidden md:block')}>
        {children}
      </div>
    </div>
  )
}
