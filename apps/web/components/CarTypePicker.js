'use client'

import { useRef, useState } from 'react'
import Image from 'next/image'
import { CarFront, Check, ChevronDown } from '@/components/icons'
import Dropdown from '@/components/Dropdown'
import { PICKER_TEXT } from '@/components/Field'
import { copy } from '@/copy/en'
import { cx } from '@/lib/cx'

const summary = (options, chosen) =>
  options.find((option) => option.value === chosen[0])?.label ?? copy.search.anyCarType

function TypeRow({ option, isSelected, onPick }) {
  return (
    <li
      role="option"
      aria-selected={isSelected}
      tabIndex={0}
      onClick={onPick}
      onKeyDown={(event) => {
        if (event.key !== 'Enter' && event.key !== ' ') return
        event.preventDefault()
        onPick()
      }}
      className={cx(
        'state-layer flex min-h-touch cursor-pointer items-center gap-3 rounded-control px-2 text-body',
        isSelected && 'bg-accent-subtle',
      )}
    >
      <span className="relative flex h-11 w-[4.5rem] shrink-0 items-center justify-center overflow-hidden rounded-control bg-fill">
        {option.photo ? (
          <Image src={option.photo} alt="" fill sizes="72px" className="object-cover" />
        ) : (
          <CarFront size={22} className="text-label-3" aria-hidden="true" />
        )}
      </span>
      <span className="flex-1 truncate font-medium">{option.label}</span>
      {isSelected && <Check size={18} className="shrink-0 text-primary" aria-hidden="true" />}
    </li>
  )
}

const PILL = cx(
  'state-layer relative flex min-h-touch max-w-full flex-wrap items-center gap-x-2 rounded-pill bg-fill pl-4 pr-3',
  PICKER_TEXT,
)

// "Any" first, so a choice is undone the same way it is made.
function TypeList({ options, chosen, onPick }) {
  const rows = [{ value: '', label: copy.search.anyCarType }, ...options]
  return (
    <ul role="listbox" aria-label={copy.search.carTypeTitle}>
      {rows.map((option) => (
        <TypeRow
          key={option.value}
          option={option}
          isSelected={option.value === chosen}
          onPick={() => onPick(option.value)}
        />
      ))}
    </ul>
  )
}

/**
 * The car type a renter would take, as a pill beside the service: a dropdown of every type with a small picture of
 * each, which closes on the pick. `value` is a list, as the search address takes it, holding one type or none.
 */
export default function CarTypePicker({ options, value, onChange }) {
  const [isOpen, setIsOpen] = useState(false)
  const button = useRef(null)
  const pick = (slug) => {
    onChange(slug ? [slug] : [])
    setIsOpen(false)
    button.current.focus()
  }
  if (options.length === 0) return null
  return (
    <>
      <button
        ref={button}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        onClick={() => setIsOpen(!isOpen)}
        className={PILL}
      >
        <CarFront size={16} className="shrink-0 text-primary" aria-hidden="true" />
        <span className="whitespace-nowrap text-label-2">{copy.search.carType}</span>
        <span className="min-w-0 truncate font-semibold">{summary(options, value)}</span>
        <ChevronDown size={16} className="shrink-0 text-label-2" aria-hidden="true" />
      </button>
      <Dropdown isOpen={isOpen} onClose={() => setIsOpen(false)} anchorRef={button}>
        <TypeList options={options} chosen={value[0] ?? ''} onPick={pick} />
      </Dropdown>
    </>
  )
}
