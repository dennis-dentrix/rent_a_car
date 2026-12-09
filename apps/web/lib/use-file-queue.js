import { useEffect, useReducer, useRef, useState } from 'react'
import { attempt } from '@/lib/attempt'
import { largestFirst, queueReducer, sendable, stagedFiles } from '@/lib/file-queue'
import { batchFraction } from '@/lib/waiting'

// A preview lives in this device's memory until it is let go.
const preview = (item) => ({ ...item, url: URL.createObjectURL(item.file) })

// Leaving the page would stop an upload half way, so the browser asks first.
function useLeaveWarning(isBusy) {
  useEffect(() => {
    if (!isBusy) return undefined
    const warn = (event) => event.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [isBusy])
}

/** Files chosen on this device, each with a preview, to mark and take out. */
export function useStaged(check, initial = []) {
  const [items, dispatch] = useReducer(queueReducer, initial)
  const latest = useRef(items)
  latest.current = items
  useEffect(() => () => latest.current.forEach((item) => URL.revokeObjectURL(item.url)), [])
  const add = (files, room) => {
    const chosen = stagedFiles(files, {
      room: room - items.length,
      check,
      makeId: () => crypto.randomUUID(),
    })
    dispatch({ type: 'add', items: chosen.map(preview) })
  }
  const remove = (item) => {
    URL.revokeObjectURL(item.url)
    dispatch({ type: 'remove', id: item.id })
  }
  const update = (id, patch) => dispatch({ type: 'update', id, patch })
  return { items, add, remove, update }
}

const IN_HAND = ['preparing', 'uploading', 'processing']

/**
 * Sends the files one at a time, biggest first. A file that is saved leaves the queue (and `onSaved` is told); one
 * that fails stays with the reason; one stopped by the person goes back to waiting.
 */
async function sendAll(list, { send, signal, update, remove, onSaved }) {
  for (const item of list) {
    if (signal.aborted) break
    const onStage = (status, percent) => update(item.id, { status, percent, problem: null })
    onStage('preparing')
    const result = await attempt(() => send(item.file, onStage, signal), { error: 'upload' })
    if (!result.error) {
      remove(item)
      onSaved()
    } else if (signal.aborted) update(item.id, { status: 'ready', percent: 0, problem: null })
    else update(item.id, { status: 'failed', problem: result.error, message: result.message })
  }
}

/**
 * Choose, look, then send. `check(file)` refuses one at once; `send(file, onStage, signal)` uploads one and resolves
 * to {} or { error, message }. Files go one at a time, biggest first; `stop` ends the one in flight and the rest. The
 * `batch` says how far it has got: the files sent, the whole number, and how far the whole is from 0 to 1.
 */
export function useFileQueue({ check, send }) {
  const { items, add, remove, update } = useStaged(check)
  const [batch, setBatch] = useState({ total: 0, done: 0 })
  const [isBusy, setBusy] = useState(false)
  const controller = useRef(null)
  useLeaveWarning(isBusy)
  const upload = async () => {
    const list = largestFirst(sendable(items))
    controller.current = new AbortController()
    setBatch({ total: list.length, done: 0 })
    setBusy(true)
    const onSaved = () => setBatch((now) => ({ ...now, done: now.done + 1 }))
    await sendAll(list, { send, signal: controller.current.signal, update, remove, onSaved })
    setBusy(false)
  }
  const stop = () => controller.current?.abort()
  const current = items.find((item) => IN_HAND.includes(item.status))
  const fraction = batchFraction({ ...batch, current })
  return {
    items,
    add,
    remove,
    upload,
    stop,
    isBusy,
    waiting: sendable(items).length,
    batch: { ...batch, fraction },
  }
}
