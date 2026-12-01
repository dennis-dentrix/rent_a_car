import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import Spinner from '@/components/Spinner'
import { copy } from '@/copy/en'

const text = copy.booking.stay
const BAR =
  'flex w-full items-stretch overflow-hidden rounded-card bg-primary text-left text-on-primary shadow-2 transition-transform duration-fast active:scale-[0.99]'

function Words({ label, value }) {
  return (
    <span className="flex min-w-0 flex-col justify-center">
      <span className="text-micro uppercase opacity-80">{label}</span>
      <span className="truncate text-headline">{value}</span>
    </span>
  )
}

function Inside({ car, name, label, isBusy }) {
  const isRequest = car.booking_mode === 'request'
  return (
    <>
      <span className="grid flex-1 grid-cols-2 gap-3 px-5 py-4">
        <Words label={label} value={name} />
        <Words
          label={isRequest ? text.barAnswer : text.barNow}
          value={isRequest ? text.barAnswerText : text.barNowText}
        />
      </span>
      <span className="flex w-16 shrink-0 items-center justify-center bg-on-primary/20">
        {isBusy ? <Spinner /> : <ArrowRight size={22} aria-hidden="true" />}
      </span>
    </>
  )
}

/**
 * The strong bar that books the car: what will happen, to which car, and what it costs now. With `href` it is a link
 * to the booking; otherwise a button that does `onClick` (such as asking for dates). `isBusy` shows a price on its way.
 */
export default function BookBar({ car, name, label, href, onClick, isBusy = false }) {
  const inside = <Inside car={car} name={name} label={label} isBusy={isBusy} />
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
