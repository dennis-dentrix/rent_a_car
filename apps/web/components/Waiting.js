'use client'

import Button from '@/components/Button'
import ProgressBar from '@/components/ProgressBar'
import Spinner from '@/components/Spinner'
import { copy } from '@/copy/en'
import { useWaitingStage } from '@/lib/use-waiting-stage'

const text = copy.waiting

/**
 * Says what is happening while something takes time. Nothing for the first second, then a spinner, and after ten
 * seconds a moving bar with a way to stop (`onCancel`). `label` says what is going on, such as "Uploading 3 of 5";
 * `fraction` is how far along (0 to 1), or null when that cannot be known.
 */
export default function Waiting({ isActive, label, fraction = null, onCancel }) {
  const stage = useWaitingStage(isActive)
  if (stage === 'none') return null
  const isLong = stage === 'bar'
  return (
    <div role="status" className="flex flex-col gap-2">
      <p className="flex items-center gap-2 text-meta text-label-2">
        {!isLong && <Spinner />}
        {label}
      </p>
      {isLong && <ProgressBar fraction={fraction} label={label} />}
      {isLong && (
        <p className="flex flex-wrap items-center gap-x-3 text-meta text-label-2">
          {text.slow}
          {onCancel && (
            <Button variant="plain" size="compact" onClick={onCancel}>
              {text.stop}
            </Button>
          )}
        </p>
      )}
    </div>
  )
}
