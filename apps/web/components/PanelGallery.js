'use client'

import { useState } from 'react'
import Image from 'next/image'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import NoPhoto from '@/components/NoPhoto'
import { copy } from '@/copy/en'
import { cx } from '@/lib/cx'

const text = copy.liveCars.panel

function Photo({ photo, className, isEager }) {
  return (
    <div className={cx('relative h-full overflow-hidden rounded-card bg-fill', className)}>
      <Image
        src={photo.src}
        alt={photo.alt}
        fill
        sizes="(min-width: 1280px) 520px, 100vw"
        loading={isEager ? 'eager' : 'lazy'}
        className="object-cover"
      />
    </div>
  )
}

function Arrows({ onStep }) {
  const button = 'flex min-h-touch min-w-touch items-center justify-center text-primary'
  return (
    <div className="absolute right-[26%] top-1/2 flex -translate-y-1/2 translate-x-1/2 rounded-pill bg-surface shadow-2">
      <button
        type="button"
        aria-label={text.previous}
        onClick={() => onStep(-1)}
        className={button}
      >
        <ChevronLeft size={20} aria-hidden="true" />
      </button>
      <button type="button" aria-label={text.next} onClick={() => onStep(1)} className={button}>
        <ChevronRight size={20} aria-hidden="true" />
      </button>
    </div>
  )
}

/** One photo large with the next one beside it, and arrows between them. `photos` are { src, alt }. */
export default function PanelGallery({ photos }) {
  const [at, setAt] = useState(0)
  if (!photos.length) {
    return (
      <div className="flex aspect-[5/2] shrink-0 items-center justify-center rounded-card bg-fill">
        <NoPhoto />
      </div>
    )
  }
  const step = (by) => setAt((now) => (now + by + photos.length) % photos.length)
  const next = photos[(at + 1) % photos.length]
  return (
    <div aria-live="polite" className="relative flex aspect-[9/4] shrink-0 gap-2">
      <Photo photo={photos[at]} className="flex-1" isEager />
      {photos.length > 1 && (
        <>
          <Photo photo={next} className="w-1/4" />
          <Arrows onStep={step} />
        </>
      )}
    </div>
  )
}
