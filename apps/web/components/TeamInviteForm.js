'use client'

import { useFormAction } from '@/lib/use-form-action'
import { inviteStaffAction } from '@/app/admin/actions'
import { inviteMemberAction } from '@/app/console/team-actions'
import Alert from '@/components/Alert'
import SubmitButton from '@/components/SubmitButton'
import TextField from '@/components/Field'
import Select from '@/components/Select'
import { copy } from '@/copy/en'

const text = copy.admin.team

/**
 * Adds a team member by email. The form clears when the invite is sent, and keeps what was typed when it is refused.
 * `scope` is 'admin' for the platform's team, which also chooses a role, or 'console' for a rental company's.
 */
export default function TeamInviteForm({ scope }) {
  const [state, run] = useFormAction(
    scope === 'admin' ? inviteStaffAction : inviteMemberAction,
    null,
  )
  const values = state?.values
  return (
    <form
      key={state?.status === 'invited' ? 'sent' : 'typing'}
      action={run}
      className="flex flex-col gap-3 pt-4"
    >
      {state?.error && <Alert tone="error" title={state.error} />}
      {state?.status === 'invited' && <Alert tone="success" title={text.invited} />}
      <TextField
        label={text.name}
        name="full_name"
        defaultValue={values?.full_name}
        autoComplete="off"
      />
      <TextField
        label={text.email}
        name="email"
        type="email"
        defaultValue={values?.email}
        autoComplete="off"
      />
      {scope === 'admin' && (
        <Select label={text.role} name="role" defaultValue="staff" options={roleOptions()} />
      )}
      <SubmitButton>{text.invite}</SubmitButton>
    </form>
  )
}

const roleOptions = () => Object.entries(text.roles).map(([value, label]) => ({ value, label }))
