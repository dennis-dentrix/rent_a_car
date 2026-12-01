import Checklist from '@/components/Checklist'
import { copy } from '@/copy/en'
import { policyLines } from '@/lib/policy-text'

/** The rules a renter books a car under: shown before booking, and as agreed afterwards. */
export default function CarRules({ rules, ...heading }) {
  if (!rules) return null
  return <Checklist {...heading} items={policyLines(rules)} note={copy.policies.askAboutCover} />
}
