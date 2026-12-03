'use client'

import { useState, useSyncExternalStore } from 'react'
import { useRouter } from 'next/navigation'
import { Heart } from '@/components/icons'
import IconSwap from '@/components/IconSwap'
import { copy } from '@/copy/en'
import { cx } from '@/lib/cx'
import { feelSuccess } from '@/lib/feel'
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

function Hearts({ isSaved }) {
  return (
    <IconSwap
      isOn={isSaved}
      on={<Heart size={22} isFilled className="text-error" />}
      off={<Heart size={22} className="text-label-3" />}
    />
  )
}

// Whether this car is on the device's list, and the press that puts it on or takes it off.
function useSavedCar(carId) {
  const router = useRouter()
  const saved = readSaved(useSyncExternalStore(subscribe, cookieValue, () => ''))
  const toggle = () => {
    document.cookie = savedCookie(toggledSaved(saved, carId))
    window.dispatchEvent(new Event(CHANGED))
    // On the saved list itself, a car taken away leaves the list.
    if (new URLSearchParams(window.location.search).has('saved')) router.refresh()
  }
  return [saved.includes(carId), toggle]
}

/** A heart that saves a car on this device. Saving it by hand is confirmed; one already saved just sits there. */
export default function SaveButton({ carId, name }) {
  const [isSaved, toggle] = useSavedCar(carId)
  const [isPressed, setIsPressed] = useState(false)
  const press = () => {
    setIsPressed(true)
    if (!isSaved) feelSuccess()
    toggle()
  }
  return (
    <button
      type="button"
      onClick={press}
      aria-pressed={isSaved}
      aria-label={copy.liveCars.save(name)}
      className="flex min-h-touch min-w-touch items-center justify-center rounded-pill transition-transform duration-fast active:scale-[0.9]"
    >
      <span className={cx('text-error', isPressed && isSaved && 'confirm')}>
        <Hearts isSaved={isSaved} />
      </span>
    </button>
  )
}
