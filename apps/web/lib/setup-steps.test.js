import { describe, expect, it } from 'vitest'
import { growthTips, setupSteps } from './setup-steps.js'

const overview = {
  company: { is_complete: false },
  vehicles_total: 0,
  vehicles_without_rate: 0,
  services: 0,
}

describe("a new company's checklist", () => {
  // Two steps lead to the same page, so the address cannot tell the steps apart.
  it('names each step differently', () => {
    const keys = setupSteps(overview).map((step) => step.key)
    expect(new Set(keys).size).toBe(keys.length)
    expect(keys).not.toContain(undefined)
  })
})

describe('what would win a company more bookings', () => {
  const car = (photos, status = 'active') => ({ status, photo_paths: photos })
  const keys = (vehicles, company) => growthTips(vehicles, company).map((tip) => tip.key)

  it('names active cars with no photo, and handovers not offered', () => {
    const cars = [car([]), car(['a.jpg']), car([], 'retired')]
    const tips = growthTips(cars, { offers_dropoff: false, offers_pickup: false })
    expect(tips.map((tip) => tip.key)).toEqual(['photos', 'handover'])
    expect(tips[0].title).toContain('1 car')
  })

  it('says nothing when there is nothing to improve', () => {
    expect(keys([car(['a.jpg'])], { offers_dropoff: true, offers_pickup: false })).toEqual([])
  })
})
