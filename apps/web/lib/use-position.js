import { useState, useSyncExternalStore } from 'react'

// Where the renter is, once they ask for distances. It stays in this browser tab and is never sent anywhere.
const KEY = 'renter-position'
const CHANGED = 'renter-position-changed'
const WAIT_MS = 10_000

const read = () => {
  try {
    return sessionStorage.getItem(KEY)
  } catch {
    return null
  }
}

const subscribe = (notify) => {
  window.addEventListener(CHANGED, notify)
  return () => window.removeEventListener(CHANGED, notify)
}

/** The device's position as { latitude, longitude }; rejects when it is refused or unknown. */
export const askPosition = () =>
  new Promise((resolve, reject) => {
    if (!navigator.geolocation) return reject(new Error('unsupported'))
    return navigator.geolocation.getCurrentPosition(
      ({ coords }) => resolve({ latitude: coords.latitude, longitude: coords.longitude }),
      reject,
      { timeout: WAIT_MS, maximumAge: 60_000 },
    )
  })

/** The remembered position (or null), a way to ask for it, and how that is going. */
export function usePosition() {
  const stored = useSyncExternalStore(subscribe, read, () => null)
  const [state, setState] = useState('idle')
  const ask = async () => {
    setState('finding')
    try {
      sessionStorage.setItem(KEY, JSON.stringify(await askPosition()))
      window.dispatchEvent(new Event(CHANGED))
      setState('idle')
    } catch {
      setState('refused')
    }
  }
  return { position: stored ? JSON.parse(stored) : null, ask, state }
}
