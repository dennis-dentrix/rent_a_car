import { AppError } from '../lib/errors.js'
import { logger } from '../lib/logger.js'
import { withServiceRole } from '../lib/supabase.js'

/**
 * Email an invitation and return the invited account's id. `details` is kept on the account and read by the email
 * template: the person's name, and the company when a rental company invites. Supabase sends again to someone who has
 * not accepted yet, and refuses once they have.
 */
export async function inviteByEmail(email, details) {
  return withServiceRole('send_invitation', async (admin) => {
    const { data, error } = await admin.auth.admin.inviteUserByEmail(email, { data: details })
    if (error?.code === 'email_exists') {
      throw new AppError('CONFLICT', {
        message: 'They have already accepted. They can use "Forgot password" to sign in.',
      })
    }
    if (error) {
      logger.error('invite_failed', { message: error.message })
      throw new AppError('VALIDATION_FAILED', { message: 'The invitation could not be sent.' })
    }
    return data.user.id
  })
}
