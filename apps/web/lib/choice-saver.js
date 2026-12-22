import { attempt } from './attempt.js'

const withChoice = (chosen, id, isOn) => {
  const next = new Set(chosen)
  if (isOn) next.add(id)
  else next.delete(id)
  return next
}

/**
 * Saves a set of choices that the server takes whole. Saves go one at a time, each built on what the server last kept,
 * so a second change made before the first is saved does not undo it. `send(ids)` resolves true when they were kept.
 */
export function createChoiceSaver(selected, send) {
  let kept = new Set(selected)
  let queue = Promise.resolve()
  const saveOne = async (id, isOn) => {
    const next = withChoice(kept, id, isOn)
    const isKept = await attempt(() => send([...next]), false)
    if (isKept) kept = next
    return { isKept, kept: [...kept] }
  }
  return function save(id, isOn) {
    const turn = queue.then(() => saveOne(id, isOn))
    // A redirect is thrown through to its caller; the next save still has its turn.
    queue = turn.catch(() => {})
    return turn
  }
}
