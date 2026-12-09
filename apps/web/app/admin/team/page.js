import AdminPage from '@/components/AdminPage'
import DrawerButton from '@/components/DrawerButton'
import TeamInviteForm from '@/components/TeamInviteForm'
import { TeamList } from '@/components/TeamPanel'
import { copy } from '@/copy/en'
import { adminGet, requireAdmin } from '@/lib/admin'

const text = copy.admin.team

export const metadata = { title: text.title }

// The page's one main action.
function AddMember() {
  return (
    <DrawerButton label={text.inviteTitle} subtitle={text.inviteHint}>
      <TeamInviteForm scope="admin" />
    </DrawerButton>
  )
}

export default async function AdminTeamPage() {
  const { token, profile } = await requireAdmin()
  const { data, error } = await adminGet('/admin/staff', token)
  return (
    <AdminPage
      title={text.title}
      subtitle={text.subtitle}
      actions={<AddMember />}
      hasError={Boolean(error)}
      isNarrow
    >
      {data && <TeamList members={data} viewerId={profile.id} scope="admin" canManage />}
    </AdminPage>
  )
}
