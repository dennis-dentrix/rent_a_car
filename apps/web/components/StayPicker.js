'use client'

import { nairobiDate } from '@carvo/shared'
import Chip from '@/components/Chip'
import DateRangePicker from '@/components/DateRangePicker'
import Select from '@/components/Select'
import { copy } from '@/copy/en'
import { fromTomorrow, weekend } from '@/lib/stay-presets'
import { earliestDay, openTimes, pickupTimeChange, stayFromNow } from '@/lib/stay-range'
import { TIME_OPTIONS } from '@/lib/stay-times'

const sameRange = (a, b) => a.start === b.start && a.end === b.end

// Shortcuts for the stays people ask for most. They need today's date, so they are built here on the
// client, when the sheet opens, and never frozen into the server-rendered page.
const presetsFor = (today) => [
  { key: 'weekend', ...weekend(today) },
  { key: 'week', ...fromTomorrow(today, 7) },
  { key: 'month', ...fromTomorrow(today, 30) },
]

function Presets({ today, value, onPick }) {
  return (
    <div className="mb-4 flex flex-wrap gap-2">
      {presetsFor(today).map((preset) => (
        <Chip
          key={preset.key}
          label={copy.search.presets[preset.key]}
          isSelected={sameRange(value, preset)}
          onToggle={() => onPick({ start: preset.start, end: preset.end })}
        />
      ))}
    </div>
  )
}

function Times({ value, now, onChange }) {
  const open = value.start && openTimes(value.start, now)
  const pickups = open ? TIME_OPTIONS.filter((option) => open.includes(option.value)) : TIME_OPTIONS
  return (
    <div className="mt-4 grid grid-cols-2 gap-3">
      <Select
        label={copy.search.pickupTime}
        value={value.startTime}
        options={pickups}
        onChange={(event) => onChange(pickupTimeChange(value, event.target.value))}
      />
      <Select
        label={copy.search.returnTime}
        value={value.endTime}
        options={TIME_OPTIONS}
        onChange={(event) => onChange({ endTime: event.target.value })}
      />
    </div>
  )
}

/**
 * Shortcuts, a calendar, and pick-up and return times, all in one sheet. `value` is the whole stay. Nothing in the
 * past can be chosen: a choice that would start before now moves to the next open time.
 */
export default function StayPicker({ value, onChange }) {
  const now = new Date()
  const change = (part) => onChange(stayFromNow({ ...value, ...part }, now))
  return (
    <div>
      <Presets today={nairobiDate(now)} value={value} onPick={change} />
      <DateRangePicker
        start={value.start}
        end={value.end}
        minDate={earliestDay(now)}
        onChange={change}
      />
      <Times value={value} now={now} onChange={change} />
    </div>
  )
}
