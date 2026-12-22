import { brand } from '@fika/shared/brand'
import { DOT, GRID, MARK_PATH, MARK_WIDTH, SMALL_MARK_WIDTH } from '@/lib/logo-geometry'

const TONES = { accent: 'text-accent', inverse: 'text-on-accent', current: '' }

const SMALL_SIZE = 16

function Mark({ size, isSingleColour }) {
  return (
    <svg width={size} height={size} viewBox={`0 0 ${GRID} ${GRID}`} fill="none" aria-hidden="true">
      <path
        d={MARK_PATH}
        stroke="currentColor"
        strokeWidth={size <= SMALL_SIZE ? SMALL_MARK_WIDTH : MARK_WIDTH}
        strokeLinecap="round"
      />
      <circle {...DOT} fill={isSingleColour ? 'currentColor' : 'var(--color-mark-pin)'} />
    </svg>
  )
}

function Tile({ size }) {
  return (
    <span
      className="inline-flex items-center justify-center rounded-panel bg-accent text-on-accent"
      style={{ width: size, height: size }}
    >
      <Mark size={size * 0.7} />
    </span>
  )
}

/**
 * variant: "mark" (stroke and dot), "wordmark" (mark and name, the header lockup), "tile" (app icon).
 * tone: "accent", "inverse", or "current" (the colour of the text around it).
 * isSingleColour draws the dot in the stroke's colour, for print and the vehicle decal.
 */
export default function Logo({
  variant = 'wordmark',
  tone = 'accent',
  size = 28,
  isSingleColour = false,
}) {
  if (variant === 'tile') return <Tile size={size} />
  const mark = <Mark size={size} isSingleColour={isSingleColour} />
  if (variant === 'mark') return <span className={TONES[tone]}>{mark}</span>
  return (
    <span className="inline-flex items-center gap-2" aria-label={brand.name} role="img">
      <span className={TONES[tone]}>{mark}</span>
      <span className={size >= 28 ? 'text-title-2 text-label' : 'text-headline text-label'}>
        {brand.name}
      </span>
    </span>
  )
}
