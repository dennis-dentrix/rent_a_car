import { BadgeCheck } from '@/components/icons'
import Link from 'next/link'
import Badge from '@/components/Badge'
import { copy } from '@/copy/en'
import { companyPath } from '@/lib/companies'
import { cx } from '@/lib/cx'

/**
 * Who rents the car out, and that the platform approved the company. With its page address (`slug`) the name links
 * to it.
 */
export default function ApprovedBy({ name, slug = null, className = 'mb-2' }) {
  return (
    <div className={cx('flex flex-wrap items-center gap-x-2 gap-y-1', className)}>
      <p className="text-footnote text-label-2">
        {slug ? (
          <Link href={companyPath(slug)} className="underline-offset-4 hover:underline">
            {name}
          </Link>
        ) : (
          name
        )}
      </p>
      <Badge tone="verified" icon={BadgeCheck}>
        {copy.liveCars.approved}
      </Badge>
    </div>
  )
}
