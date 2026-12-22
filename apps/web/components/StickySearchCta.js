'use client'

import { useEffect, useState } from 'react'
import { CalendarCheck, MessageCircle, Search } from '@/components/icons'
import { useAnalytics } from '@/components/AnalyticsProvider'
import Button from '@/components/Button'
import { copy } from '@/copy/en'

// Chosen by name: a server page cannot hand an icon to this client component.
const ICONS = { search: Search, ask: MessageCircle, book: CalendarCheck }

/**
 * A floating main button on phones, shown once its target has scrolled out of view, so the main action is always
 * one tap away. `targetId` is the element it stands in for; with `isShownBelow` it also shows while that element is
 * still further down, or hidden behind the tab bar. It leads to the target unless given an `href` of its own.
 */
export default function StickySearchCta({
  targetId,
  label = copy.home.help.sticky,
  icon = 'search',
  href,
  isShownBelow = false,
}) {
  const Icon = ICONS[icon]
  const [isVisible, setIsVisible] = useState(false)
  const { track } = useAnalytics()

  useEffect(() => {
    const target = document.getElementById(targetId)
    if (!target) return undefined
    const watch = ([entry]) => {
      const isAbove = entry.boundingClientRect.top < 0
      setIsVisible(entry.intersectionRatio < 1 && (isShownBelow || isAbove))
    }
    // The bottom strip is under the tab bar, so a button there does not count as seen.
    const options = { rootMargin: '0px 0px -80px 0px', threshold: [0, 1] }
    const observer = new IntersectionObserver(watch, options)
    observer.observe(target)
    return () => observer.disconnect()
  }, [targetId, isShownBelow])

  if (!isVisible) return null
  return (
    <div className="animate-rise fixed inset-x-4 bottom-[calc(theme(spacing.tabbar)+env(safe-area-inset-bottom)+0.75rem)] z-stickyBar lg:hidden">
      <Button
        href={href ?? `#${targetId}`}
        isFullWidth
        className="shadow-2"
        onClick={() => track('sticky_bar_cta_clicked')}
      >
        <Icon size={20} aria-hidden="true" />
        {label}
      </Button>
    </div>
  )
}
