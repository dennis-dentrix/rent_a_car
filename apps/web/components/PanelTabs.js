'use client'

import { useId, useState } from 'react'
import { cx } from '@/lib/cx'

const STEPS = { ArrowLeft: -1, ArrowRight: 1 }

function Tab({ tab, base, isOn, onChoose, onKey }) {
  return (
    <button
      type="button"
      role="tab"
      id={`${base}-${tab.id}-tab`}
      aria-selected={isOn}
      aria-controls={`${base}-${tab.id}`}
      tabIndex={isOn ? 0 : -1}
      onClick={() => onChoose(tab.id)}
      onKeyDown={onKey}
      className={cx(
        'min-h-touch whitespace-nowrap border-b-2 px-1 text-callout font-semibold',
        isOn ? 'border-primary text-primary' : 'border-transparent text-label-3 hover:text-label',
      )}
    >
      {tab.label}
    </button>
  )
}

// The arrow keys move along the tabs, taking the focus with them.
function useArrowKeys({ tabs, current, choose, base }) {
  return (event) => {
    const step = STEPS[event.key]
    if (!step) return
    event.preventDefault()
    const index = tabs.findIndex((tab) => tab.id === current)
    const next = tabs[(index + step + tabs.length) % tabs.length].id
    choose(next)
    document.getElementById(`${base}-${next}-tab`)?.focus()
  }
}

/** Underlined tabs. `tabs` are { id, label, content }; every panel stays on the page, so nothing typed is lost. */
export default function PanelTabs({ label, tabs }) {
  const base = useId()
  const [current, setCurrent] = useState(tabs[0].id)
  const onKey = useArrowKeys({ tabs, current, choose: setCurrent, base })
  return (
    <div className="flex flex-col gap-4">
      <div role="tablist" aria-label={label} className="flex gap-6 border-b border-separator">
        {tabs.map((tab) => (
          <Tab
            key={tab.id}
            tab={tab}
            base={base}
            isOn={tab.id === current}
            onChoose={setCurrent}
            onKey={onKey}
          />
        ))}
      </div>
      {tabs.map((tab) => (
        <div
          key={tab.id}
          role="tabpanel"
          id={`${base}-${tab.id}`}
          aria-labelledby={`${base}-${tab.id}-tab`}
          className={tab.id === current ? 'flex flex-col gap-4' : 'hidden'}
        >
          {tab.content}
        </div>
      ))}
    </div>
  )
}
