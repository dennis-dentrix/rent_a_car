'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import { ChevronLeft, ChevronRight, Minus, Plus, X } from '@/components/icons'
import IconButton from '@/components/IconButton'
import Overlay from '@/components/Overlay'
import { copy } from '@/copy/en'
import { cx } from '@/lib/cx'
import { useZoomPan } from '@/lib/use-zoom-pan'

const text = copy.liveCars.page.viewer
const CONTROL = '!bg-viewer-glass !text-on-viewer backdrop-blur'

// One picture that can be pinched, dragged and double-tapped. Keyed by the photo, so each starts unzoomed.
function Stage({ photo, onSwipe }) {
  const { frame, view, handlers, zoomBy } = useZoomPan({ onSwipe })
  return (
    <>
      <div ref={frame} {...handlers} className="absolute inset-0 touch-none select-none">
        <div
          className="relative h-full w-full"
          style={{ transform: `translate(${view.x}px, ${view.y}px) scale(${view.scale})` }}
        >
          <Image
            src={photo.src}
            alt={photo.alt}
            fill
            sizes="100vw"
            draggable={false}
            className="object-contain"
          />
        </div>
      </div>
      <div className="absolute inset-x-0 bottom-0 flex justify-center gap-3 pb-[max(1rem,env(safe-area-inset-bottom))]">
        <IconButton label={text.zoomOut} className={CONTROL} onClick={() => zoomBy(1 / 1.5)}>
          <Minus size={22} aria-hidden="true" />
        </IconButton>
        <IconButton label={text.zoomIn} className={CONTROL} onClick={() => zoomBy(1.5)}>
          <Plus size={22} aria-hidden="true" />
        </IconButton>
      </div>
    </>
  )
}

function Step({ by, onStep }) {
  const isBack = by < 0
  const Icon = isBack ? ChevronLeft : ChevronRight
  return (
    <IconButton
      label={isBack ? text.previous : text.next}
      onClick={() => onStep(by)}
      className={cx(
        CONTROL,
        'absolute top-1/2 hidden -translate-y-1/2 md:inline-flex',
        isBack ? 'left-4' : 'right-4',
      )}
    >
      <Icon size={24} aria-hidden="true" />
    </IconButton>
  )
}

function Viewer({ photos, startAt, onClose }) {
  const [at, setAt] = useState(startAt)
  const step = (by) => setAt((now) => (now + by + photos.length) % photos.length)
  useEffect(() => {
    const onKey = (event) => {
      if (event.key === 'ArrowLeft') step(-1)
      if (event.key === 'ArrowRight') step(1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })
  const isMany = photos.length > 1
  return (
    <div className="relative h-dvh w-full">
      <Stage key={at} photo={photos[at]} onSwipe={isMany ? step : () => {}} />
      <div className="pointer-events-none absolute inset-x-0 top-0 flex items-center justify-between p-4 pt-[max(1rem,env(safe-area-inset-top))]">
        <p className="pointer-events-auto rounded-pill bg-viewer-glass px-3 py-1 text-footnote backdrop-blur">
          {text.position(at + 1, photos.length)}
        </p>
        <IconButton
          label={text.close}
          onClick={onClose}
          className={cx(CONTROL, 'pointer-events-auto')}
        >
          <X size={22} aria-hidden="true" />
        </IconButton>
      </div>
      {isMany && (
        <>
          <Step by={-1} onStep={step} />
          <Step by={1} onStep={step} />
        </>
      )}
    </div>
  )
}

/** Every photo of a car, full screen: swipe or use the arrows to change photo, pinch, scroll or tap to zoom. `photos` are { src, alt }. */
export default function PhotoViewer({ photos, startAt, label, isOpen, onClose }) {
  return (
    <Overlay isOpen={isOpen} onClose={onClose} label={label} placement="full">
      <Viewer photos={photos} startAt={startAt} onClose={onClose} />
    </Overlay>
  )
}
