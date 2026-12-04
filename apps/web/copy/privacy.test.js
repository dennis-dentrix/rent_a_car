import { describe, expect, it } from 'vitest'
import { fraudWarning } from './fraud-warning.js'
import { privacy } from './privacy.js'
import { terms } from './terms.js'

describe.each([
  ['privacy policy', privacy, '/privacy'],
  ['terms and conditions', terms, '/terms'],
  ['fraud warning', fraudWarning, '/fraud-warning'],
])('%s copy', (_name, page, path) => {
  it('gives every section its own anchor, a heading, and text, so the contents list works', () => {
    const ids = page.sections.map((section) => section.id)
    expect(new Set(ids).size).toBe(ids.length)
    page.sections.forEach((section) => {
      expect(section.id).toMatch(/^[a-z]+(-[a-z]+)*$/)
      expect(section.heading.trim()).not.toBe('')
      expect(section.paragraphs.length).toBeGreaterThan(0)
    })
  })

  it('lives at the address the footer links to', () => {
    expect(page.path).toBe(path)
  })
})
