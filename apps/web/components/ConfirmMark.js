'use client'

import { useEffect } from 'react'
import { CircleCheck } from '@/components/icons'
import { cx } from '@/lib/cx'
import { feelSuccess } from '@/lib/feel'

/** The tick of a success: it pops, a ring leaves it, and a phone gives a tap. Give it a new `key` to confirm again. */
export default function ConfirmMark({ size = 20, className }) {
  useEffect(feelSuccess, [])
  return (
    <span className={cx('confirm shrink-0 self-start', className)}>
      <CircleCheck size={size} aria-hidden="true" />
    </span>
  )
}
