'use client'

import { X } from '@/components/icons'
import IconButton from '@/components/IconButton'
import Overlay from '@/components/Overlay'
import { copy } from '@/copy/en'

/**
 * A question over the page. The close button is always at the top, and the answers sit well apart so one is not
 * pressed for the other. `actions` are Buttons, stacked in order.
 */
export default function Dialog({ isOpen, onClose, title, description, actions }) {
  return (
    <Overlay isOpen={isOpen} onClose={onClose} label={title} placement="center">
      <div className="p-5">
        <div className="flex items-start justify-between gap-3">
          <h2 className="text-title-2">{title}</h2>
          <IconButton label={copy.consoleUi.close} onClick={onClose} className="shrink-0">
            <X size={20} aria-hidden="true" />
          </IconButton>
        </div>
        {description && <p className="mt-2 text-callout text-label-2">{description}</p>}
        <div className="mt-6 flex flex-col gap-5">{actions}</div>
      </div>
    </Overlay>
  )
}
