'use client'

import Overlay from '@/components/Overlay'
import { useSheetDrag } from '@/lib/use-sheet-drag'

/** Filters, pickers, currency, the quote breakdown. A grabber and a bottom sheet on phones, a centred dialog on larger screens. */
export default function Sheet({ isOpen, onClose, title, children }) {
  const drag = useSheetDrag(onClose)
  return (
    <Overlay isOpen={isOpen} onClose={onClose} label={title}>
      <div className="pb-safe px-4 pb-5 md:px-5 md:pt-5">
        {/* The whole strip is the handle, so a thumb finds it. The sheet also closes by a tap outside or Escape. */}
        <div
          {...drag}
          className="flex h-8 cursor-grab touch-none items-center justify-center md:hidden"
          aria-hidden="true"
        >
          <div className="h-1 w-9 rounded-pill bg-control-off" />
        </div>
        <h2 className="mb-4 text-title-2">{title}</h2>
        {children}
      </div>
    </Overlay>
  )
}
