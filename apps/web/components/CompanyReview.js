import { reviewOperatorAction } from '@/app/admin/operators/actions'
import AdminDecision from '@/components/AdminDecision'
import Panel from '@/components/Panel'
import { copy } from '@/copy/en'

const text = copy.adminCompanies.review

// The moves the database allows from each standing; a rejected company has none.
const MOVES = {
  pending: {
    noteLabel: text.rejectReason,
    answers: [
      { value: 'approved', label: text.approve, variant: 'primary' },
      { value: 'rejected', label: text.reject, variant: 'destructive' },
    ],
  },
  approved: {
    noteLabel: text.suspendReason,
    answers: [
      {
        value: 'suspended',
        label: text.suspend,
        variant: 'destructive',
        confirm: text.confirmSuspend,
      },
    ],
  },
  suspended: { answers: [{ value: 'approved', label: text.reinstate, variant: 'primary' }] },
}

/** What the admin may decide about this company now. */
export default function CompanyReview({ company }) {
  const moves = MOVES[company.status]
  if (!moves) return null
  return (
    <Panel title={text.title} hint={text.hints[company.status]}>
      <AdminDecision
        key={company.status}
        action={reviewOperatorAction}
        id={company.id}
        answerName="to"
        noteName={moves.noteLabel && 'reason'}
        noteLabel={moves.noteLabel}
        answers={moves.answers}
      />
    </Panel>
  )
}
