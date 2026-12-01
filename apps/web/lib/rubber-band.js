// How a dragged sheet behaves at and past its edges.
const GIVE = 0.55
// Let go past a third of its height, or flick it down faster than this (px per ms), and it closes.
const CLOSE_SHARE = 1 / 3
const FLICK = 0.5

/** How far something moves when pulled past its edge: less and less, never as far as `room`. */
export const rubberBand = (pull, room) => (pull * room * GIVE) / (room + GIVE * Math.abs(pull))

/** Where a bottom sheet sits while dragged: down follows the finger, up meets resistance. */
export const sheetOffset = (pull, height) => (pull > 0 ? pull : rubberBand(pull, height))

/** Whether letting go closes the sheet. `ms` is how long the drag took. */
export const isDismissed = ({ pull, ms, height }) =>
  pull > 0 && (pull > height * CLOSE_SHARE || pull / Math.max(ms, 1) > FLICK)
