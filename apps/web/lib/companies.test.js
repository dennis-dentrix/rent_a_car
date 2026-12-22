import { describe, expect, it } from 'vitest'
import { companyDescription, companyPath, companyPin } from './companies.js'
import { companyJsonLd } from './structured-data.js'

describe('a company page', () => {
  it('lives under the rental companies address', () => {
    expect(companyPath('acme-cars')).toBe('/rental-companies/acme-cars')
  })

  it('has a pin only when the company has set one', () => {
    expect(companyPin({ latitude: -1.28, longitude: 36.82 })).toEqual({
      latitude: -1.28,
      longitude: 36.82,
    })
    expect(companyPin({ latitude: null, longitude: null })).toBeNull()
  })

  it('describes itself in its own words, cut at a word, or else in the plain default', () => {
    expect(companyDescription({ about: null }, 'Plain.')).toBe('Plain.')
    expect(companyDescription({ about: '  Cars   for\nweddings. ' }, 'Plain.')).toBe(
      'Cars for weddings.',
    )
    const long = companyDescription({ about: 'word '.repeat(60) }, 'Plain.')
    expect(long.length).toBeLessThanOrEqual(155)
    expect(long).toMatch(/word…$/)
  })
})

describe('a company page’s markup', () => {
  it('is marked up as a car rental, with its place and picture only when it has them', () => {
    const base = {
      name: 'Acme Cars',
      description: 'Acme Cars lists 2 cars.',
      path: '/rental-companies/acme',
    }
    const bare = companyJsonLd({ ...base, pin: null, imageUrl: null })
    expect(bare).toMatchObject({ '@type': 'AutoRental', name: 'Acme Cars' })
    expect(bare).not.toHaveProperty('geo')
    expect(bare).not.toHaveProperty('image')
    expect(bare).not.toHaveProperty('logo')
    const full = companyJsonLd({
      ...base,
      pin: { latitude: -1.28, longitude: 36.82 },
      imageUrl: 'https://media.example/a.jpg',
      logoUrl: 'https://media.example/logo.png',
    })
    expect(full.geo).toMatchObject({ latitude: -1.28, longitude: 36.82 })
    expect(full.image).toBe('https://media.example/a.jpg')
    expect(full.logo).toBe('https://media.example/logo.png')
  })
})
