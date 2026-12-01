import { useEffect, useReducer, useRef, useState } from 'react'
import { attempt } from '@/lib/attempt'
import { queueReducer, sendable, stagedFiles } from '@/lib/file-queue'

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

function useStaged(check) {
  const [items, dispatch] = useReducer(queueReducer, [])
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

/**
 * Choose, look, then send. `check(file)` refuses one at once; `send(file, onStage)` uploads one and resolves to {}
 * or { error, message }. Files go one at a time; each leaves the queue when it is saved, and one that fails stays with the reason.
 */
export function useFileQueue({ check, send }) {
  const { items, add, remove, update } = useStaged(check)
  const [isBusy, setBusy] = useState(false)
  useLeaveWarning(isBusy)
  const upload = async () => {
    setBusy(true)
    for (const item of sendable(items)) {
      const onStage = (status, percent) => update(item.id, { status, percent, problem: null })
      onStage('preparing')
      const result = await attempt(() => send(item.file, onStage), { error: 'upload' })
      if (!result.error) remove(item)
      else update(item.id, { status: 'failed', problem: result.error, message: result.message })
    }
    setBusy(false)
  }
  return { items, add, remove, upload, isBusy, waiting: sendable(items).length }
}
