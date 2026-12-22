'use client'

import { useEffect, useState } from 'react'
import { ChevronDown, Download, Upload } from '@/components/icons'
import { DatesSheet } from '@/components/DatesField'
import { copy } from '@/copy/en'
import { formatStayRange } from '@/lib/stay-range'
import { formatTimeLabel } from '@/lib/stay-times'

const text = copy.booking.stay

const moment = (day, time) =>
  day ? `${formatStayRange({ start: day })}, ${formatTimeLabel(time)}` : copy.search.addDates

function End({ icon: Icon, label, value, onOpen }) {
  return (
    <button type="button" onClick={onOpen} className="flex flex-col gap-1 text-left">
      <span className="text-staff-heading uppercase text-label-2">{label}</span>
      <span className="num flex min-h-control items-center gap-3 rounded-control bg-fill px-3 text-callout">
        <Icon size={18} className="shrink-0 text-primary" aria-hidden="true" />
        <span className="flex-1">{value}</span>
        <ChevronDown size={16} className="shrink-0 text-primary" aria-hidden="true" />
      </span>
    </button>
  )
}

/**
 * When the car is collected and when it comes back, each opening the same date picker. `error` opens it and says
 * why. `onDone` is told when the picker closes.
 */
export default function StayEnds({ stay, onChange, onDone, error }) {
  const [isOpen, setIsOpen] = useState(false)
  const open = () => setIsOpen(true)
  useEffect(() => {
    if (error) setIsOpen(true)
  }, [error])
  const close = () => {
    setIsOpen(false)
    onDone?.()
  }
  return (
    <div className="flex flex-col gap-3">
      <End
        icon={Download}
        label={text.pickupAt}
        value={moment(stay.start, stay.startTime)}
        onOpen={open}
      />
      <End
        icon={Upload}
        label={text.returnAt}
        value={moment(stay.start && (stay.end ?? stay.start), stay.endTime)}
        onOpen={open}
      />
      {error && <p className="text-footnote text-error">{error}</p>}
      <DatesSheet isOpen={isOpen} onClose={close} stay={stay} onChange={onChange} />
    </div>
  )
}
