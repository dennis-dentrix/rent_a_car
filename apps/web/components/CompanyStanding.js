import StatusPill from '@/components/StatusPill'
import { copy } from '@/copy/en'

const TONES = { pending: 'warning', approved: 'success', suspended: 'error', rejected: 'neutral' }

/** Where a rental company stands with the platform. */
export default function CompanyStanding({ status }) {
  return <StatusPill tone={TONES[status]}>{copy.adminCompanies.statuses[status]}</StatusPill>
}
