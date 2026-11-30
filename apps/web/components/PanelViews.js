'use client'

import { useState } from 'react'
import SegmentedControl from '@/components/SegmentedControl'
import { copy } from '@/copy/en'

const text = copy.liveCars.panel
const VIEWS = [
  { value: 'book', label: text.book },
  { value: 'details', label: text.details },
]

/** The car panel's two views, one at a time: booking it, and reading about it. */
export default function PanelViews({ book, details }) {
  const [view, setView] = useState('book')
  return (
    <div className="flex flex-col gap-4">
      <SegmentedControl label={text.views} options={VIEWS} value={view} onChange={setView} />
      {/* Both stay on the page, so chosen dates are not lost when the view changes. */}
      <div className={view === 'book' ? 'flex flex-col gap-3' : 'hidden'}>{book}</div>
      <div className={view === 'details' ? 'flex flex-col gap-6' : 'hidden'}>{details}</div>
    </div>
  )
}
