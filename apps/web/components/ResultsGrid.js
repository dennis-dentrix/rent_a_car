import { cx } from '@/lib/cx'

/**
 * The grid of search results and of their loading shapes: one column on a phone, then as many as fit beside the
 * filters, which is three on a laptop and wider.
 */
export default function ResultsGrid({ children, isBesidePanel = false, ...props }) {
  return (
    <ul
      className={cx(
        'grid grid-cols-[repeat(auto-fill,minmax(min(100%,16rem),1fr))] gap-5',
        isBesidePanel && 'wide:grid-cols-1',
      )}
      {...props}
    >
      {children}
    </ul>
  )
}
