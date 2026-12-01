'use client'

import { attempt } from '@/lib/attempt'
import { useState, useTransition } from 'react'
import { markNoShowAction, recordMilestoneAction } from '@/app/console/actions'
import Alert from '@/components/Alert'
import Button from '@/components/Button'
import ConfirmButton from '@/components/ConfirmButton'
import { copy } from '@/copy/en'

const text = copy.journey

const canMarkNoShow = ({ status, no_show_at: noShowAt, start_at: startAt }, now) =>
  ['confirmed', 'ready'].includes(status) && !noShowAt && new Date(startAt) < now

/** The company's one button for the next step, and "did not come" once the start time has passed. */
export default function CompanyStep({ bookingId, journey, startAt, now }) {
  const [problem, setProblem] = useState(false)
  const [isBusy, startWork] = useTransition()
  const run = (work) => startWork(async () => setProblem(!(await attempt(work, false))))
  const step = journey.company_action
  return (
    <div className="flex flex-col gap-3">
      {problem && <Alert tone="error" title={text.failed} />}
      {step ? (
        <>
          <Button
            isFullWidth
            isLoading={isBusy}
            onClick={() => run(() => recordMilestoneAction(bookingId, step))}
          >
            {text.actions[step]}
          </Button>
          <p className="text-footnote text-label-2">{text.actionHint}</p>
        </>
      ) : (
        <p className="text-body text-label-2">{text.noActions}</p>
      )}
      {journey.no_show_at && <p className="text-callout font-semibold">{text.noShowDone}</p>}
      {canMarkNoShow({ ...journey, start_at: startAt }, new Date(now)) && (
        <ConfirmButton
          words={text.confirmNoShow}
          onYes={() => run(() => markNoShowAction(bookingId))}
          variant="destructive"
          size="compact"
          isLoading={isBusy}
        >
          {text.noShow}
        </ConfirmButton>
      )}
    </div>
  )
}
