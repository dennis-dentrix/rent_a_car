// One drawing for the mark, used by the Logo component and by the generated favicon, social image and hero backdrop.
// A 48 x 48 grid: an "F" drawn as one transit stroke, with the arrival dot as its middle bar. The dot is kept apart
// from the stroke so it can move on its own: rolling in like a wheel and stopping here, beside the curve.
export const GRID = 48

// The stem, up into a quarter turn of radius 14, out along the top bar.
export const MARK_PATH = 'M15 39V23A14 14 0 0 1 29 9H34'

export const MARK_WIDTH = 6
// At tab size the stroke is thickened so the mark holds at 16 px.
export const SMALL_MARK_WIDTH = 8

export const DOT = { cx: 28, cy: 25, r: 5 }
