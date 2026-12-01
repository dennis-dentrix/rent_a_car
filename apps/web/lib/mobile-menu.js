import { copy } from '@/copy/en'

const text = copy.menu
const entry = (href, label, icon) => ({ href, label, icon })

// The side list takes one flat list, each page naming its section.
const inGroup = (group, pages) => pages.map((page) => ({ ...page, group }))

/**
 * The public site's menu: { tiles, items }. It holds only what the tab bar below does not, so nothing is offered
 * twice. `home` is the signed-in person's area, or undefined for a visitor.
 */
export const siteMenu = (home) => ({
  tiles: [],
  items: inGroup(text.more, [
    entry('/blog', text.guides, 'guides'),
    entry('/operators', text.companies, 'companies'),
    ...(home ? [entry('/settings', text.settings, 'settings')] : []),
    entry('/privacy', text.privacy, 'policies'),
  ]),
})

/** A console's menu: the pages that count something as tiles, then every other page under its section's name. */
export const consoleMenu = (pages) => ({
  tiles: pages.filter((page) => page.badge),
  items: [
    ...pages.filter((page) => !page.badge),
    ...inGroup(text.more, [entry('/settings', text.settings, 'settings')]),
  ],
})
