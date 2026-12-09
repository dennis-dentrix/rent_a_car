import { cx } from '@/lib/cx'

// Never an empty bar: a sliver says it has begun.
const FIRST_SLIVER = 0.04

/**
 * A bar with stripes that always run, against the way it fills, so it never looks frozen and feels quicker. `fraction`
 * is 0 to 1, or null when how much is left cannot be known (the bar is then full width and moving).
 */
export default function ProgressBar({ fraction = null, label, className }) {
  const isKnown = fraction !== null
  const shown = isKnown ? Math.max(fraction, FIRST_SLIVER) : 1
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={isKnown ? Math.round(fraction * 100) : undefined}
      className={cx('h-2 w-full overflow-hidden rounded-pill bg-fill', className)}
    >
      <div
        className="progress-stripes h-full rounded-pill bg-primary transition-[width] duration-standard"
        style={{ width: `${shown * 100}%` }}
      />
    </div>
  )
}
