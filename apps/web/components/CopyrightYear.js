'use client'

import { useEffect, useRef } from 'react'
import { nairobiDate } from '@carvo/shared'

const thisYear = () => nairobiDate(new Date()).slice(0, 4)

/**
 * The year in Nairobi. A page may be served from a copy made last year, so the browser writes the year again once the
 * page is there; the server's year is what search engines read.
 */
export default function CopyrightYear() {
  const year = useRef(null)
  useEffect(() => {
    year.current.textContent = thisYear()
  }, [])
  return (
    <span ref={year} suppressHydrationWarning>
      {thisYear()}
    </span>
  )
}
