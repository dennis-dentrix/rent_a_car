'use client'

import SubmitButton from '@/components/SubmitButton'
import { useFormAction } from '@/lib/use-form-action'
import { updateStaffAction } from '@/app/admin/actions'
import { updateMemberAction } from '@/app/console/team-actions'
import Alert from '@/components/Alert'
import { copy } from '@/copy/en'

const text = copy.admin.team

function Change({ children, ...rest }) {
  return (
    <SubmitButton variant="tonal" size="compact" isFullWidth={false} {...rest}>
      {children}
    </SubmitButton>
  )
}

/**
 * Send the invitation again, switch a member's access off or on, and for the platform's team (`role` given) change
 * their role.
 */
export default function TeamMemberActions({ id, role, isActive, isPending }) {
  const [state, run] = useFormAction(role ? updateStaffAction : updateMemberAction, null)
  return (
    <form action={run} className="flex flex-col gap-2">
      <input type="hidden" name="id" value={id} />
      {state?.error && <Alert tone="error" title={state.error} />}
      {state?.status === 'invited' && <Alert tone="success" title={text.invited} />}
      <div className="flex flex-wrap gap-2">
        {isActive && (
          <Change name="resend" value="true" disabled={!isPending}>
            {isPending ? text.resend : text.accepted}
          </Change>
        )}
        {role && (
          <Change name="role" value={role === 'admin' ? 'staff' : 'admin'}>
            {role === 'admin' ? text.makeStaff : text.makeAdmin}
          </Change>
        )}
        <Change name="active" value={String(!isActive)}>
          {isActive ? text.switchOff : text.switchOn}
        </Change>
      </div>
    </form>
  )
}
