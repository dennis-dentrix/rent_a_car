'use client'

import { createContext, useCallback, useContext, useRef, useState } from 'react'
import ConfirmMark from '@/components/ConfirmMark'

const ToastContext = createContext(() => {})

/** Call `useToast()(message)` after an action succeeds. Errors use Alert, never a toast. */
export const useToast = () => useContext(ToastContext)

const DURATION_MS = 4000

export function ToastProvider({ children }) {
  const [message, setMessage] = useState(null)
  const timer = useRef(null)

  const count = useRef(0)

  const show = useCallback((text) => {
    window.clearTimeout(timer.current)
    // The number draws the toast afresh, so the same words confirm again.
    count.current += 1
    setMessage({ text, id: count.current })
    timer.current = window.setTimeout(() => setMessage(null), DURATION_MS)
  }, [])

  return (
    <ToastContext.Provider value={show}>
      {children}
      <div
        role="status"
        aria-live="polite"
        className="pointer-events-none fixed inset-x-0 bottom-24 z-toast flex justify-center px-4 lg:bottom-6"
      >
        {message && (
          <p
            key={message.id}
            className="glass flex animate-rise items-center gap-3 rounded-pill border border-separator px-5 py-3 text-callout font-medium shadow-2"
          >
            <ConfirmMark className="self-center text-success" />
            {message.text}
          </p>
        )}
      </div>
    </ToastContext.Provider>
  )
}
