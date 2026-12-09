'use client'

import { Pencil } from '@/components/icons'
import DrawerButton from '@/components/DrawerButton'
import ResourceForm from '@/components/ResourceForm'

/** A button that opens one record's form in a drawer, for a page about that record. */
export default function EditRecord({ label, title, row, formProps }) {
  return (
    <DrawerButton label={label} icon={Pencil} title={title}>
      <ResourceForm row={row} {...formProps} />
    </DrawerButton>
  )
}
