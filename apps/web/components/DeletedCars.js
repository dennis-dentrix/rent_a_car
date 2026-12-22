'use client'

import { useState, useTransition } from 'react'
import { formatShortDate } from '@fika/shared'
import { restoreCarAction } from '@/app/admin/car-actions'
import Alert from '@/components/Alert'
import Button from '@/components/Button'
import InsetList from '@/components/InsetList'
import { copy } from '@/copy/en'
import { attempt } from '@/lib/attempt'
import { carName } from '@/lib/car-facts'
import { Trash2 } from '@/components/icons'
import EmptyState from '@/components/EmptyState'

const text = copy.consoleUi.fleet.deleted

/** The deleted cars, each with Restore. A restored car leaves the list at once and comes back if the server refuses. */
export default function DeletedCars({ cars }) {
  const [restored, setRestored] = useState([])
  const [problem, setProblem] = useState(null)
  const [, startRestoring] = useTransition()
  const restore = (car) => {
    setProblem(null)
    setRestored((ids) => [...ids, car.id])
    startRestoring(async () => {
      const result = await attempt(() => restoreCarAction({ scope: 'console', vehicleId: car.id }))
      if (!result.error) return
      setRestored((ids) => ids.filter((id) => id !== car.id))
      setProblem(result.error)
    })
  }
  const shown = cars.filter((car) => !restored.includes(car.id))
  const items = shown.map((car) => ({
    id: car.id,
    title: `${carName(car, copy.adminFleet.noMake)} · ${car.registration}`,
    detail: text.eraseAfter(formatShortDate(car.erase_after)),
    trailing: (
      <Button variant="tonal" size="compact" onClick={() => restore(car)}>
        {text.restore}
      </Button>
    ),
  }))
  return (
    <div className="flex flex-col gap-3">
      {problem && <Alert tone="error" title={problem} />}
      {items.length ? (
        <InsetList items={items} />
      ) : (
        <EmptyState variant="card" icon={Trash2} title={text.empty} />
      )}
    </div>
  )
}
