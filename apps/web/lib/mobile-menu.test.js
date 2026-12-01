import { describe, expect, it } from 'vitest'
import { consoleMenu, siteMenu } from './mobile-menu.js'

const hrefs = (items) => items.map((item) => item.href)

describe('the phone menu of the site', () => {
  it('holds only what the tab bar does not', () => {
    const pages = hrefs(siteMenu('/account').items)
    expect(pages).toEqual(['/blog', '/operators', '/settings', '/privacy'])
    expect(siteMenu('/console').tiles).toEqual([])
  })

  it('offers a visitor no account pages', () => {
    expect(hrefs(siteMenu(undefined).items)).not.toContain('/settings')
  })
})

describe('the phone menu of a console', () => {
  it('shows counted pages as tiles and lists each other page once', () => {
    const menu = consoleMenu([
      { href: '/console', label: 'Today', group: 'Run' },
      { href: '/console/bookings', label: 'Bookings', group: 'Run', badge: 'waiting_requests' },
    ])
    expect(hrefs(menu.tiles)).toEqual(['/console/bookings'])
    expect(hrefs(menu.items)).toEqual(['/console', '/settings'])
  })
})
