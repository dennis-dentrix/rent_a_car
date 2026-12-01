import { describe, expect, it } from 'vitest'
import { consoleMenu, siteMenu } from './mobile-menu.js'

const hrefs = (items) => items.map((item) => item.href)

describe('the phone menu of the site', () => {
  it('holds only what the tab bar does not', () => {
    expect(hrefs(siteMenu('/account'))).toEqual(['/blog', '/operators', '/settings', '/privacy'])
  })

  it('offers a visitor no account pages', () => {
    expect(hrefs(siteMenu(undefined))).not.toContain('/settings')
  })
})

describe('the phone menu of a console', () => {
  it('lists every page that is not a tab, once', () => {
    const pages = [{ href: '/console' }, { href: '/console/bookings' }, { href: '/console/owners' }]
    const tabs = [{ href: '/console' }, { href: '/console/bookings' }]
    expect(hrefs(consoleMenu(pages, tabs))).toEqual(['/console/owners', '/settings'])
  })
})
