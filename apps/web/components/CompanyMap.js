import { ExternalLink } from '@/components/icons'
import { copy } from '@/copy/en'
import { mapsLink } from '@/lib/pin'

const text = copy.location
// The example file's placeholder is not a key: showing a map with it would show Google's refusal instead.
const SET = process.env.NEXT_PUBLIC_GOOGLE_MAPS_EMBED_KEY
const KEY = SET === 'your-maps-key' ? '' : SET

const embedAddress = ({ latitude, longitude }) =>
  `https://www.google.com/maps/embed/v1/place?key=${KEY}&q=${latitude},${longitude}&zoom=15`

/**
 * A company's pinned place on a Google map, with a link that opens it in Google Maps. Without a map key only the
 * link is shown.
 */
export default function CompanyMap({ pin, name }) {
  return (
    <div className="flex flex-col gap-2">
      {KEY && (
        <iframe
          title={text.mapTitle(name)}
          src={embedAddress(pin)}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          className="h-44 w-full shrink-0 rounded-card border border-separator"
        />
      )}
      <a
        href={mapsLink(pin)}
        target="_blank"
        rel="noreferrer"
        className="inline-flex min-h-touch items-center gap-2 self-start text-callout font-semibold text-primary"
      >
        <ExternalLink size={16} aria-hidden="true" />
        {text.open}
      </a>
    </div>
  )
}
