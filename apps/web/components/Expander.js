import { cx } from '@/lib/cx'

/**
 * Room that opens under the control that asked for it, so the eye never loses its place. Closed, its content is out of
 * sight and out of reach of the keyboard. It clips what overflows, so it is not for fields with pop-up lists.
 */
export default function Expander({ isOpen, children }) {
  return (
    <div
      className={cx(
        'grid transition-[grid-template-rows,opacity,visibility] duration-slow ease-standard',
        isOpen ? 'visible grid-rows-[1fr] opacity-100' : 'invisible grid-rows-[0fr] opacity-0',
      )}
    >
      <div className="min-h-0 overflow-hidden">{children}</div>
    </div>
  )
}
