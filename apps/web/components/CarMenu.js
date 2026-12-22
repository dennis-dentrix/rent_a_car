'use client'

import { useCallback, useId, useRef, useState } from 'react'
import Link from 'next/link'
import { ArrowRight, ChevronDown, ChevronUp } from '@/components/icons'
import { copy } from '@/copy/en'
import { useDismiss } from '@/lib/use-dismiss'

const text = copy.liveCars.menu
const LINK = 'inline-flex min-h-touch items-center text-callout font-medium hover:text-primary'

function Column({ title, links }) {
  return (
    <div>
      <h2 className="mb-1 text-caption font-bold uppercase text-label-2">{title}</h2>
      <ul className="flex flex-col">
        {links.map((link) => (
          <li key={link.href}>
            <Link href={link.href} className={LINK}>
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}

// The full width of the header, under it: columns of links over a line that leads to everything.
function Panel({ id, columns }) {
  return (
    <div className="mx-auto max-w-page px-10">
      <div id={id} className="grid grid-cols-3 gap-8 py-6">
        {columns.map((column) => (
          <Column key={column.title} {...column} />
        ))}
      </div>
      <div className="border-t border-separator py-2">
        <Link href="/cars" className={`${LINK} gap-2 font-semibold`}>
          {text.all}
          <ArrowRight size={18} aria-hidden="true" />
        </Link>
      </div>
    </div>
  )
}

/** Shortcuts into the car list, from a wide screen. Opens on a press; closes on Escape, a tap outside, or a link. */
export default function CarMenu({ columns }) {
  const [isOpen, setIsOpen] = useState(false)
  const id = useId()
  const button = useRef(null)
  const panel = useRef(null)
  const dismiss = useCallback(({ isEscape } = {}) => {
    setIsOpen(false)
    if (isEscape) button.current?.focus()
  }, [])
  useDismiss([button, panel], isOpen, dismiss)
  if (columns.length === 0) return null
  const Chevron = isOpen ? ChevronUp : ChevronDown
  return (
    <div className="hidden lg:block">
      <button
        ref={button}
        type="button"
        aria-expanded={isOpen}
        aria-controls={id}
        onClick={() => setIsOpen(!isOpen)}
        className="state-layer inline-flex min-h-touch items-center gap-1 rounded-control px-3 text-callout font-semibold"
      >
        {text.open}
        <Chevron size={20} aria-hidden="true" />
      </button>
      {isOpen && (
        <div
          ref={panel}
          onClick={(event) => event.target.closest('a') && dismiss()}
          className="animate-menu-in absolute inset-x-0 top-full origin-top border-b border-separator bg-surface-raised shadow-2"
        >
          <Panel id={id} columns={columns} />
        </div>
      )}
    </div>
  )
}
