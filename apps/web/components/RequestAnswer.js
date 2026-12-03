import { answerRequestAction } from '@/app/console/hire-actions'
import AdminDecision from '@/components/AdminDecision'
import Panel from '@/components/Panel'
import { copy } from '@/copy/en'
import { momentText } from '@/lib/admin-format'
import { REQUEST_ANSWERS } from '@/lib/hire'

const text = copy.hire.request

/** A renter's request, to accept or decline before it expires. */
export default function RequestAnswer({ booking }) {
  return (
    <Panel isCollapsible title={text.title} hint={text.hint(momentText(booking.hold_expires_at))}>
      <AdminDecision
        action={answerRequestAction}
        id={booking.id}
        answerName="answer"
        noteName="reason"
        noteLabel={text.reason}
        answers={REQUEST_ANSWERS}
      />
    </Panel>
  )
}
