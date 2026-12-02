export const MIN_SCALE = 1
export const MAX_SCALE = 5

const clamp = (value, low, high) => Math.min(high, Math.max(low, value))

/**
 * The picture at `scale`, moved to (x, y) but never so far that its edge leaves the frame: at 1 it cannot move,
 * and the farther in, the more it may. `size` is the frame's width and height.
 */
export function framed({ scale, x, y }, size) {
  const next = clamp(scale, MIN_SCALE, MAX_SCALE)
  const reachX = ((next - 1) * size.width) / 2
  const reachY = ((next - 1) * size.height) / 2
  // Adding zero turns a negative zero into a plain one.
  return { scale: next, x: clamp(x, -reachX, reachX) + 0, y: clamp(y, -reachY, reachY) + 0 }
}

export const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y)
