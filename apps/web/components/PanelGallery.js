'use client'

import { useState } from 'react'
import Image from 'next/image'
import { ChevronLeft, ChevronRight } from '@/components/icons'
import NoPhoto from '@/components/NoPhoto'
import PhotoViewer from '@/components/PhotoViewer'
import { copy } from '@/copy/en'
import { cx } from '@/lib/cx'

const text = copy.liveCars.panel

function Photo({ photo, className, isEager, onOpen }) {
  return (
    <button
      type="button"
      aria-label={photo.alt}
      onClick={onOpen}
      className={cx(
        'relative h-full cursor-zoom-in overflow-hidden rounded-card bg-fill',
        className,
      )}
    >
      <Image
        src={photo.src}
        alt={photo.alt}
        fill
        sizes="(min-width: 1280px) 520px, 100vw"
        loading={isEager ? 'eager' : 'lazy'}
        className="object-cover"
      />
    </button>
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
  const [isViewing, setIsViewing] = useState(false)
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
      <Photo photo={photos[at]} className="flex-1" isEager onOpen={() => setIsViewing(true)} />
      {photos.length > 1 && (
        <>
          <Photo photo={next} className="w-1/4" onOpen={() => step(1)} />
          <Arrows onStep={step} />
        </>
      )}
      <PhotoViewer
        photos={photos}
        startAt={at}
        label={photos[at].alt}
        isOpen={isViewing}
        onClose={() => setIsViewing(false)}
      />
    </div>
  )
}
