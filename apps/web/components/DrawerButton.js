'use client'

import { useState } from 'react'
import Button from '@/components/Button'
import Drawer from '@/components/Drawer'
import { Plus } from '@/components/icons'

/**
 * A page action that opens its form in a drawer, so the form is out of the way until it is wanted. The drawer is headed
 * with `title`, or the button's own label.
 */
export default function DrawerButton({
  label,
  icon: Icon = Plus,
  title = label,
  subtitle,
  children,
}) {
  const [isOpen, setIsOpen] = useState(false)
  return (
    <>
      <Button size="compact" isFullWidth={false} onClick={() => setIsOpen(true)}>
        <Icon size={16} aria-hidden="true" />
        {label}
      </Button>
      <Drawer isOpen={isOpen} onClose={() => setIsOpen(false)} title={title} subtitle={subtitle}>
        {children}
      </Drawer>
    </>
  )
}
