// Files chosen on this device and waiting to be sent. Pure rules; the hook in use-file-queue.js does the work.

/**
 * The chosen files as queue entries, no more than there is room for. `check(file)` names why one cannot be sent
 * (or null), so a bad one says so at once.
 */
export function stagedFiles(files, { room, check, makeId }) {
  return files.slice(0, Math.max(0, room)).map((file) => {
    const problem = check(file)
    return { id: makeId(file), file, problem, status: problem ? 'refused' : 'ready' }
  })
}

const CHANGES = {
  add: (items, { items: added }) => [...items, ...added],
  remove: (items, { id }) => items.filter((item) => item.id !== id),
  update: (items, { id, patch }) =>
    items.map((item) => (item.id === id ? { ...item, ...patch } : item)),
}

export const queueReducer = (items, action) => CHANGES[action.type](items, action)

/** The files the upload button sends: new ones, and ones that failed. */
export const sendable = (items) => items.filter((item) => ['ready', 'failed'].includes(item.status))

/** Biggest first: the slow ones go while the person is paying attention, and what is left feels quick. */
export const largestFirst = (items) => [...items].sort((a, b) => b.file.size - a.file.size)
