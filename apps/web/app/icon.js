import { ImageResponse } from 'next/og'
import { brand } from '@fika/shared/brand'
import { DOT, GRID, MARK_PATH, SMALL_MARK_WIDTH } from '@/lib/logo-geometry'

export const size = { width: 64, height: 64 }
export const contentType = 'image/png'

// The tab icon is the mark, heavier, on the brand tile. The dot stays: it is the middle bar of the letter.
export default function Icon() {
  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: brand.accent,
        borderRadius: 14,
      }}
    >
      <svg width="46" height="46" viewBox={`0 0 ${GRID} ${GRID}`} fill="none">
        <path d={MARK_PATH} stroke="#FFFFFF" strokeWidth={SMALL_MARK_WIDTH} strokeLinecap="round" />
        <circle cx={DOT.cx} cy={DOT.cy} r={DOT.r} fill={brand.markPin} />
      </svg>
    </div>,
    size,
  )
}
