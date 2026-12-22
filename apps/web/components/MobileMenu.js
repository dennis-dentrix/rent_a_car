'use client'

import { useState } from 'react'
import { Menu as MenuIcon } from '@/components/icons'
import IconButton from '@/components/IconButton'
import MenuHeader from '@/components/MenuHeader'
import Overlay from '@/components/Overlay'
import SideNav from '@/components/SideNav'
import { copy } from '@/copy/en'
import { consoleMenu, siteMenu } from '@/lib/mobile-menu'
import { useWho } from '@/lib/use-who'

/**
 * The phone's menu, sliding in from the right: who you are, the pages the tab bar does not have, and your choices. A
 * console passes its `items` and `tabs`; the public site works its pages out from who is looking. `children` are the
 * settings kept at the foot.
 */
export default function MobileMenu({ items, tabs, children }) {
  const { who } = useWho()
  const [isOpen, setIsOpen] = useState(false)
  const pages = items ? consoleMenu(items, tabs) : siteMenu(who?.home)
  const close = () => setIsOpen(false)
  // Choosing a page closes the menu, including the page already in view.
  const closeOnLink = (event) => event.target.closest('a') && close()
  return (
    <>
      <IconButton label={copy.menu.open} aria-haspopup="dialog" onClick={() => setIsOpen(true)}>
        <MenuIcon size={22} aria-hidden="true" />
      </IconButton>
      <Overlay isOpen={isOpen} onClose={close} label={copy.menu.open} placement="menu">
        <div onClick={closeOnLink} className="flex min-h-full flex-col">
          <MenuHeader who={who} onClose={close} />
          <div className="flex flex-1 flex-col gap-6 px-4 py-5">
            <SideNav items={pages} label={copy.menu.open} />
          </div>
          <div className="pb-safe flex flex-col gap-4 border-t border-separator px-4 py-4">
            {children}
          </div>
        </div>
      </Overlay>
    </>
  )
}
