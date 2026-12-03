'use client'

import { useState } from 'react'
import { SERVICE_GROUPS } from '@carvo/shared'
import { setServicesAction } from '@/app/console/actions'
import StatusPill from '@/components/StatusPill'
import Switch from '@/components/Switch'
import { copy } from '@/copy/en'
import { createChoiceSaver } from '@/lib/choice-saver'
import { SERVICE_GROUP_ICONS } from '@/lib/service-icons'

const text = copy.operatorConsole.services

function GroupHeader({ group, on, total }) {
  const Icon = SERVICE_GROUP_ICONS[group]
  return (
    <header className="flex items-center gap-3 border-b border-separator px-5 py-4">
      <span className="flex size-10 shrink-0 items-center justify-center rounded-card bg-accent-subtle text-primary">
        <Icon size={22} aria-hidden="true" />
      </span>
      <h2 className="min-w-0 flex-1 text-section">{copy.services.groups[group].label}</h2>
      <StatusPill tone={on > 0 ? 'success' : 'neutral'}>{text.offered(on, total)}</StatusPill>
    </header>
  )
}

function ServiceGroup({ group, ids, kept, selected, onChange }) {
  const on = ids.filter((id) => kept.includes(id)).length
  return (
    <section className="overflow-hidden rounded-panel border border-separator bg-surface shadow-1">
      <GroupHeader group={group} on={on} total={ids.length} />
      <ul className="divide-y divide-separator">
        {ids.map((id) => (
          <li key={id} className="px-5 py-4">
            <Switch
              label={copy.services.items[id]}
              hint={text.hints[id]}
              isOn={selected.includes(id)}
              onChange={(isOn) => onChange(id, isOn)}
              failedText={text.failed}
            />
          </li>
        ))}
      </ul>
    </section>
  )
}

/**
 * The services a company offers, grouped as renters see them. Each switch saves the whole set and rolls back if
 * refused. The counts follow what the server has kept, not what has only been pressed.
 */
export default function ServiceSwitches({ selected }) {
  const [kept, setKept] = useState(selected)
  const [save] = useState(() => createChoiceSaver(selected, setServicesAction))
  const change = async (id, isOn) => {
    const result = await save(id, isOn)
    setKept(result.kept)
    return result.isKept
  }
  return (
    <div className="flex flex-col gap-5">
      {Object.entries(SERVICE_GROUPS).map(([group, ids]) => (
        <ServiceGroup
          key={group}
          group={group}
          ids={ids}
          kept={kept}
          selected={selected}
          onChange={change}
        />
      ))}
    </div>
  )
}
