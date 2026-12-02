import { BadgeCheck } from 'lucide-react'
import Badge from '@/components/Badge'
import { copy } from '@/copy/en'
import { cx } from '@/lib/cx'

/** Who rents the car out, and that Carvo approved the company. */
export default function ApprovedBy({ name, className = 'mb-2' }) {
  return (
    <div className={cx('flex flex-wrap items-center gap-x-2 gap-y-1', className)}>
      <p className="text-footnote text-label-2">{name}</p>
      <Badge tone="verified" icon={BadgeCheck}>
        {copy.liveCars.approved}
      </Badge>
    </div>
  )
}
