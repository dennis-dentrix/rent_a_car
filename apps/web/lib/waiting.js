// How a wait is shown, by how long it has lasted. A short wait shows nothing but the pressed control; a longer one a
// spinner; a long one a bar and the way to give up.
export const SPINNER_AFTER_MS = 1000
export const BAR_AFTER_MS = 10_000

export function waitingStage(elapsedMs) {
  if (elapsedMs >= BAR_AFTER_MS) return 'bar'
  return elapsedMs >= SPINNER_AFTER_MS ? 'spinner' : 'none'
}

// How far one file has got. Sending the bytes is most of the work and the server's check is the rest, so a file whose
// bytes are all sent is still not done: the bar never stands at the end while something is left.
export function fileFraction({ status, percent = 0 }) {
  if (status === 'uploading') return 0.05 + 0.85 * (percent / 100)
  const FRACTIONS = { preparing: 0.02, processing: 0.95, done: 1 }
  return FRACTIONS[status] ?? 0
}

/** How far a saved report has got, from the step it is on: photos prepared, sent, then the report itself. */
export function reportFraction(step, done = 0, total = 1) {
  if (step === 'uploading') return 0.05 + 0.85 * (done / Math.max(total, 1))
  const FRACTIONS = { preparing: 0.05, saving: 0.95 }
  return FRACTIONS[step] ?? 0
}

/** The whole batch, from 0 to 1: the files done, plus how far the one in hand has got. */
export const batchFraction = ({ total, done, current }) =>
  total === 0 ? 0 : Math.min(1, (done + (current ? fileFraction(current) : 0)) / total)
