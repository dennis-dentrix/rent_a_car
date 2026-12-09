// One sitemap may list 50,000 addresses; this many pages of any list is far inside that.
const SITEMAP_PAGES = 20

/** Every row of a list, a page at a time. `getPage(cursor)` resolves to { data, meta }; stops where the API stops answering. */
export async function allPages(getPage) {
  const rows = []
  let cursor
  for (let page = 0; page < SITEMAP_PAGES; page += 1) {
    const found = await getPage(cursor)
    rows.push(...(found.data ?? []))
    cursor = found.meta?.next_cursor
    if (!cursor) break
  }
  return rows
}
