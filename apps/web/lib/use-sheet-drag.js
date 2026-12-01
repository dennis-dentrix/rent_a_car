import { useRef } from 'react'
import { motion } from '@/styles/tokens'
import { isDismissed, sheetOffset } from '@/lib/rubber-band'

const SETTLE = `transform ${motion.duration.slow} ${motion.easing.drawer}`

// Puts the sheet where the finger has it. Pulled up, its surface carries on below so no gap opens under it.
function follow(sheet, pull) {
  sheet.style.transition = 'none'
  sheet.style.transform = `translateY(${sheetOffset(pull, sheet.offsetHeight)}px)`
  sheet.style.boxShadow = '0 50vh 0 0 var(--color-surface)'
}

// Springs back to its place, or closes and forgets the drag.
function release(sheet, isClosing, onClose) {
  sheet.style.transition = isClosing ? '' : SETTLE
  sheet.style.transform = ''
  if (isClosing) {
    sheet.style.boxShadow = ''
    onClose()
  }
}

/** Handlers for the grabber of a bottom sheet. One finger at a time. */
export function useSheetDrag(onClose) {
  const start = useRef(null)
  const end = (event) => {
    if (start.current?.id !== event.pointerId) return
    const sheet = event.currentTarget.closest('dialog')
    const pull = event.clientY - start.current.y
    const ms = event.timeStamp - start.current.at
    start.current = null
    release(sheet, isDismissed({ pull, ms, height: sheet.offsetHeight }), onClose)
  }
  return {
    onPointerDown: (event) => {
      if (start.current || !event.isPrimary) return
      start.current = { id: event.pointerId, y: event.clientY, at: event.timeStamp }
      event.currentTarget.setPointerCapture(event.pointerId)
    },
    onPointerMove: (event) => {
      if (start.current?.id !== event.pointerId) return
      follow(event.currentTarget.closest('dialog'), event.clientY - start.current.y)
    },
    onPointerUp: end,
    onPointerCancel: end,
  }
}
