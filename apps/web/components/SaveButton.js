'use client'

import { useSyncExternalStore } from 'react'
import { useRouter } from 'next/navigation'
import { Heart } from 'lucide-react'
import { copy } from '@/copy/en'
import { cx } from '@/lib/cx'
import { SAVED_COOKIE, readSaved, savedCookie, toggledSaved } from '@/lib/saved'

const CHANGED = 'saved-cars-changed'

const cookieValue = () =>
  document.cookie
    .split('; ')
    .find((entry) => entry.startsWith(`${SAVED_COOKIE}=`))
    ?.split('=')[1] ?? ''

const subscribe = (notify) => {
  window.addEventListener(CHANGED, notify)
  return () => window.removeEventListener(CHANGED, notify)
}

/** A heart that saves a car on this device. */
export default function SaveButton({ carId, name }) {
  const router = useRouter()
  const saved = readSaved(useSyncExternalStore(subscribe, cookieValue, () => ''))
  const isSaved = saved.includes(carId)
  const toggle = () => {
    document.cookie = savedCookie(toggledSaved(saved, carId))
    window.dispatchEvent(new Event(CHANGED))
    // On the saved list itself, a car taken away leaves the list.
    if (new URLSearchParams(window.location.search).has('saved')) router.refresh()
  }
  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={isSaved}
      aria-label={copy.liveCars.save(name)}
      className="flex min-h-touch min-w-touch items-center justify-center rounded-pill transition-transform duration-fast active:scale-[0.9]"
    >
      <Heart
        size={22}
        className={cx(isSaved ? 'fill-error text-error' : 'text-label-3')}
        aria-hidden="true"
      />
    </button>
  )
}
