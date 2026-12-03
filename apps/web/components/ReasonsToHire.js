import Link from 'next/link'
import { ArrowRight } from '@/components/icons'
import SectionHeading from '@/components/SectionHeading'
import { copy } from '@/copy/en'
import { SERVICE_GROUP_ICONS } from '@/lib/service-icons'

const text = copy.home.reasons
const REASONS = [
  { group: 'car_hire', href: '/car-hire' },
  { group: 'transfers', href: '/transfers' },
  { group: 'events', href: '/events' },
]

function Reason({ group, href }) {
  const Icon = SERVICE_GROUP_ICONS[group]
  return (
    <li>
      <Link
        href={href}
        className="flex h-full items-start gap-4 rounded-panel border border-separator bg-surface p-5 transition-shadow duration-standard hover:shadow-2"
      >
        <span className="flex size-12 shrink-0 items-center justify-center rounded-card bg-accent-subtle text-primary">
          <Icon size={24} aria-hidden="true" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-headline">{copy.services.groups[group].label}</span>
          <span className="block text-callout text-label-2">{text.lines[group]}</span>
        </span>
        <ArrowRight size={18} className="shrink-0 text-primary" aria-hidden="true" />
      </Link>
    </li>
  )
}

/** Why people hire a car, each leading to what is offered for it. */
export default function ReasonsToHire() {
  return (
    <section>
      <SectionHeading title={text.title} />
      <ul className="grid gap-4 md:grid-cols-3">
        {REASONS.map((reason) => (
          <Reason key={reason.group} {...reason} />
        ))}
      </ul>
    </section>
  )
}
