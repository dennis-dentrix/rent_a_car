import Link from 'next/link'
import { ArrowRight } from '@/components/icons'
import Spinner from '@/components/Spinner'

const BAR =
  'flex w-full items-stretch overflow-hidden rounded-card bg-primary text-left text-on-primary shadow-2 transition-transform duration-fast active:scale-[0.99]'

function Inside({ label, isBusy }) {
  return (
    <>
      <span className="flex min-w-0 flex-1 items-center px-5 py-4 text-headline">{label}</span>
      <span className="flex w-16 shrink-0 items-center justify-center bg-primary-glass">
        {isBusy ? <Spinner /> : <ArrowRight size={22} aria-hidden="true" />}
      </span>
    </>
  )
}

/**
 * The strong bar that takes the next step with the car: one plain label and an arrow. With `href` it is a link to the
 * booking; otherwise a button that does `onClick` (such as asking for dates). `isBusy` shows a price on its way. What
 * it costs and when it is paid are shown beside it, not inside it.
 */
export default function BookBar({ label, href, onClick, isBusy = false }) {
  const inside = <Inside label={label} isBusy={isBusy} />
  if (href && !isBusy) {
    return (
      <Link href={href} className={BAR}>
        {inside}
      </Link>
    )
  }
  return (
    <button type="button" onClick={onClick} disabled={isBusy} aria-busy={isBusy} className={BAR}>
      {inside}
    </button>
  )
}
