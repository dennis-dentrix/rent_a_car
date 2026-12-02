import { useCallback, useRef, useState } from 'react'
import { distance, framed } from '@/lib/zoom-pan'

const START = { scale: 1, x: 0, y: 0 }
const ZOOMED_IN = 2.5
const DOUBLE_TAP_MS = 300
const SWIPE_PX = 60
const TAP_PX = 8

const point = (event) => ({ x: event.clientX, y: event.clientY })

// What a finger movement asks of the picture: two fingers resize it, one moves it once it is zoomed in.
function wanted(gesture, [one, two], view) {
  if (two) return { scale: (gesture.scale * distance(one, two)) / gesture.gap }
  const dx = one.x - gesture.from.x
  const dy = one.y - gesture.from.y
  gesture.moved = Math.max(gesture.moved, Math.hypot(dx, dy))
  return view.scale > 1 ? { x: gesture.at.x + dx, y: gesture.at.y + dy } : {}
}

const toggled = (view) => (view.scale > 1 ? START : { scale: ZOOMED_IN })

const startOf = ([one, two], view) =>
  two ? { gap: distance(one, two), scale: view.scale } : { from: one, at: view, moved: 0 }

/**
 * Pinch, drag, wheel, double tap and button zoom for one picture in a frame. A single finger on an unzoomed picture
 * is a swipe, reported to `onSwipe` as -1 or 1; zoomed in, it moves the picture. Give `frame` to the element that
 * holds the picture and spread `handlers` on it.
 */
export function useZoomPan({ onSwipe }) {
  const frame = useRef(null)
  const [view, setView] = useState(START)
  const touches = useRef(new Map())
  const gesture = useRef(null)
  const lastTap = useRef(0)

  const reframe = useCallback(
    (next) => setView((now) => framed({ ...now, ...next }, frame.current.getBoundingClientRect())),
    [],
  )
  const zoomBy = (factor) => reframe({ scale: view.scale * factor })

  const down = (event) => {
    event.currentTarget.setPointerCapture(event.pointerId)
    touches.current.set(event.pointerId, point(event))
    gesture.current = startOf([...touches.current.values()], view)
  }

  const move = (event) => {
    if (!touches.current.has(event.pointerId)) return
    touches.current.set(event.pointerId, point(event))
    reframe(wanted(gesture.current, [...touches.current.values()], view))
  }

  const up = (event) => {
    const end = touches.current.get(event.pointerId)
    touches.current.delete(event.pointerId)
    const { from, moved } = gesture.current ?? {}
    if (!end || !from || touches.current.size) return
    const isTap = moved < TAP_PX
    if (isTap && Date.now() - lastTap.current < DOUBLE_TAP_MS) reframe(toggled(view))
    if (isTap) lastTap.current = Date.now()
    if (view.scale === 1 && Math.abs(end.x - from.x) > SWIPE_PX) onSwipe(end.x < from.x ? 1 : -1)
  }

  const handlers = {
    onPointerDown: down,
    onPointerMove: move,
    onPointerUp: up,
    onPointerCancel: up,
    onWheel: (event) => zoomBy(event.deltaY < 0 ? 1.2 : 1 / 1.2),
  }
  return { frame, view, handlers, zoomBy }
}
