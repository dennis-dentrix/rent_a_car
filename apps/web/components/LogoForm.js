'use client'

import { removeLogoAction } from '@/app/console/actions'
import PictureForm from '@/components/PictureForm'
import { copy } from '@/copy/en'
import { uploadLogo } from '@/lib/logo-upload'

/** The company's logo, shown on its public page and beside its name in the list of companies. */
export default function LogoForm({ name, src }) {
  return (
    <PictureForm
      text={copy.operatorConsole.resources.company.logo}
      name={name}
      src={src}
      upload={uploadLogo}
      remove={removeLogoAction}
    />
  )
}
