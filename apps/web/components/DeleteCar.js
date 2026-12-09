'use client'

import { useRouter } from 'next/navigation'
import { useState, useTransition } from 'react'
import { deleteCarAction } from '@/app/admin/car-actions'
import Alert from '@/components/Alert'
import ConfirmButton from '@/components/ConfirmButton'
import Panel from '@/components/Panel'
import { copy } from '@/copy/en'
import { attempt } from '@/lib/attempt'

const text = copy.adminFleet.vehicle

/** Moves the car to the deleted cars, then returns to the fleet. A refusal (a booking still open) stays on the page. */
export default function DeleteCar({ car, backHref }) {
  const router = useRouter()
  const [problem, setProblem] = useState(null)
  const [isDeleting, startDeleting] = useTransition()
  const remove = () =>
    startDeleting(async () => {
      const result = await attempt(() => deleteCarAction(car))
      if (result.error) setProblem(result.error)
      else router.push(backHref)
    })
  return (
    <Panel title={text.deleteTitle} hint={text.deleteHint}>
      <div className="flex flex-col gap-3" aria-busy={isDeleting}>
        {problem && <Alert tone="error" title={problem} />}
        <ConfirmButton
          words={text.confirmDelete}
          onYes={remove}
          variant="plain"
          disabled={isDeleting}
        >
          {text.deleteAction}
        </ConfirmButton>
      </div>
    </Panel>
  )
}
