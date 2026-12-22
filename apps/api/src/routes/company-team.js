import { inviteMemberSchema, updateMemberSchema } from '@fika/shared'
import { handle } from '../middleware/respond.js'
import {
  inviteMember,
  listTeam,
  resendMemberInvite,
  setMemberAccess,
} from '../services/company-team.js'

/** The company's team, under `/operator/team`. */
export function mountCompanyTeam(router) {
  router.get(
    '/team',
    handle(async (req) => ({ data: await listTeam(req.auth) })),
  )
  router.post(
    '/team',
    handle(async (req) => ({
      data: await inviteMember(req.auth, inviteMemberSchema.parse(req.body)),
      status: 201,
    })),
  )
  router.post(
    '/team/:id/invite',
    handle(async (req) => ({ data: await resendMemberInvite(req.auth, req.params.id) })),
  )
  router.patch(
    '/team/:id',
    handle(async (req) => ({
      data: await setMemberAccess(req.auth, req.params.id, updateMemberSchema.parse(req.body)),
    })),
  )
}
