import AdminPage from '@/components/AdminPage'
import DrawerButton from '@/components/DrawerButton'
import TeamInviteForm from '@/components/TeamInviteForm'
import { TeamList } from '@/components/TeamPanel'
import { copy } from '@/copy/en'
import { consoleGet, isCompanyOwner, requireOperator } from '@/lib/console'

const text = copy.operatorConsole.team

export const metadata = { title: text.title }

// The page's one main action.
function AddMember() {
  const { inviteTitle } = copy.admin.team
  return (
    <DrawerButton label={inviteTitle} subtitle={text.inviteHint}>
      <TeamInviteForm scope="console" />
    </DrawerButton>
  )
}

export default async function ConsoleTeamPage() {
  const { token, profile } = await requireOperator()
  const { data, error } = await consoleGet('/operator/team', token)
  const isOwner = isCompanyOwner(profile)
  // Nobody can be added before the admin's approval.
  const canAdd = isOwner && profile.operator.status === 'approved'
  return (
    <AdminPage
      title={text.title}
      subtitle={isOwner ? text.subtitle : text.ownerOnly}
      actions={canAdd && <AddMember />}
      hasError={Boolean(error)}
      isNarrow
    >
      {data && (
        <TeamList members={data} viewerId={profile.id} scope="console" canManage={isOwner} />
      )}
    </AdminPage>
  )
}
