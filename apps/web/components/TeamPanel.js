'use client'

import { useState } from 'react'
import Avatar from '@/components/Avatar'
import Badge from '@/components/Badge'
import Drawer from '@/components/Drawer'
import InsetList from '@/components/InsetList'
import TeamMemberActions from '@/components/TeamMemberActions'
import { copy } from '@/copy/en'

const text = copy.admin.team
const company = copy.operatorConsole.team

// What the person is on this team: a role on the platform's, owner or member in a rental company.
const standing = (member, scope) => {
  if (scope === 'admin') {
    return { label: text.roles[member.role], isHigher: member.role === 'admin' }
  }
  return { label: member.is_owner ? company.owner : company.member, isHigher: member.is_owner }
}

// Where they stand, and only what is unusual about the person.
function MemberBadges({ member, scope, isYou }) {
  const { label, isHigher } = standing(member, scope)
  return (
    <span className="flex flex-wrap justify-end gap-1.5">
      {isYou && <Badge>{text.you}</Badge>}
      {member.deleted_at && <Badge tone="warning">{text.inactive}</Badge>}
      {member.is_invite_pending && <Badge tone="warning">{text.pending}</Badge>}
      <Badge tone={isHigher ? 'accent' : 'neutral'}>{label}</Badge>
    </span>
  )
}

const toItem = (member, { scope, viewerId, onOpen }) => {
  const isYou = member.id === viewerId
  return {
    id: member.id,
    leading: <Avatar name={member.full_name} size={40} />,
    title: member.full_name,
    detail: member.email,
    trailing: <MemberBadges member={member} scope={scope} isYou={isYou} />,
    onSelect: onOpen && !isYou ? () => onOpen(member.id) : undefined,
  }
}

/**
 * Everyone on a team, one row each. Where the viewer may manage it, choosing a person opens what can be done with
 * their account. `scope` is 'admin' or 'console'.
 */
export function TeamList({ members, viewerId, scope, canManage }) {
  const [openId, setOpenId] = useState(null)
  const open = members.find((member) => member.id === openId)
  const onOpen = canManage ? setOpenId : undefined
  return (
    <>
      <InsetList items={members.map((m) => toItem(m, { scope, viewerId, onOpen }))} />
      <Drawer
        isOpen={Boolean(open)}
        onClose={() => setOpenId(null)}
        title={open?.full_name ?? ''}
        subtitle={open?.email}
      >
        {open && (
          <div className="pt-4">
            <TeamMemberActions
              key={open.id}
              id={open.id}
              role={scope === 'admin' ? open.role : undefined}
              isActive={!open.deleted_at}
              isPending={open.is_invite_pending}
            />
          </div>
        )}
      </Drawer>
    </>
  )
}
