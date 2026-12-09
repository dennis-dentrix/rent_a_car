'use client'

import { removeAvatarAction } from '@/app/(site)/account/actions'
import PictureForm from '@/components/PictureForm'
import { copy } from '@/copy/en'
import { PROFILE_CHANGED } from '@/lib/avatar'
import { uploadAvatar } from '@/lib/avatar-upload'

// The header stays mounted from page to page, so it is told when the picture changes.
const announce = () => window.dispatchEvent(new Event(PROFILE_CHANGED))

/** The person's picture, shown beside their name. */
export default function AvatarForm({ name, src }) {
  return (
    <PictureForm
      text={copy.auth.account}
      name={name}
      src={src}
      upload={uploadAvatar}
      remove={removeAvatarAction}
      afterChange={announce}
    />
  )
}
