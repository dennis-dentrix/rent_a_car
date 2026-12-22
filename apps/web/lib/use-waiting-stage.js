import { useEffect, useState } from 'react'
import { BAR_AFTER_MS, SPINNER_AFTER_MS } from '@/lib/waiting'

/** 'none', then 'spinner' after a second, then 'bar' after ten, for as long as `isActive`. */
export function useWaitingStage(isActive) {
  const [stage, setStage] = useState('none')
  useEffect(() => {
    if (!isActive) return undefined
    const timers = [
      setTimeout(() => setStage('spinner'), SPINNER_AFTER_MS),
      setTimeout(() => setStage('bar'), BAR_AFTER_MS),
    ]
    return () => {
      timers.forEach(clearTimeout)
      setStage('none')
    }
  }, [isActive])
  return isActive ? stage : 'none'
}
