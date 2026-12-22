import Link from 'next/link'
import { copy } from '@/copy/en'

const text = copy.auth.signUp.accept

// A new tab, so what has been typed into the form is not lost while reading.
function Document({ page, label }) {
  return (
    <Link href={page.path} target="_blank" className="font-semibold text-primary underline">
      {label}
    </Link>
  )
}

/** The tick that accepts the terms. `defaultValue` puts it back after a refused submit. */
export default function TermsField({ defaultValue, error, ...input }) {
  const errorId = `${input.name}-error`
  return (
    <div className="flex flex-col gap-1">
      <label className="flex min-h-touch items-start gap-3 text-callout">
        <input
          type="checkbox"
          {...input}
          defaultChecked={Boolean(defaultValue)}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          className="mt-0.5 size-5 shrink-0 accent-primary"
        />
        <span>
          {text.before} <Document page={copy.terms} label={text.terms} /> {text.between}{' '}
          <Document page={copy.privacy} label={text.privacy} />.
        </span>
      </label>
      {error && (
        <p id={errorId} className="text-footnote text-error">
          {error}
        </p>
      )}
    </div>
  )
}
