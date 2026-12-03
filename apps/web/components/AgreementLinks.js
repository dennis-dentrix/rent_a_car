import { copy } from '@/copy/en'

const text = copy.agreementFile

const LOOK =
  'inline-flex min-h-touch items-center rounded-pill px-4 text-callout font-semibold transition-transform duration-fast active:scale-[0.97]'

/**
 * Open the agreement in a new tab, or save it. Plain links on purpose: the app's own links fetch ahead of a click,
 * and each fetch of the company's copy is logged as the renter's ID being read. `of` is 'renter' or 'company'.
 */
export default function AgreementLinks({ bookingId, of }) {
  const href = `/downloads/agreement/${bookingId}?of=${of}`
  return (
    <div className="flex flex-wrap gap-3">
      <a
        href={href}
        target="_blank"
        rel="noopener"
        className={`${LOOK} bg-accent-subtle text-primary`}
      >
        {text.open}
        <span className="sr-only"> {copy.consoleUi.newTab}</span>
      </a>
      <a href={`${href}&save=1`} className={`${LOOK} bg-fill`}>
        {text.save}
      </a>
    </div>
  )
}
