import { copy } from '@/copy/en'

// What a new company does first, in order, and how the overview shows each is done.
const STEPS = [
  ['company', (overview) => overview.company.is_complete],
  ['vehicle', (overview) => overview.vehicles_total > 0],
  ['price', (overview) => overview.vehicles_total > 0 && overview.vehicles_without_rate === 0],
  ['service', (overview) => overview.services > 0],
]

export const setupSteps = (overview) =>
  STEPS.map(([key, isDone]) => ({
    ...copy.operatorConsole.today.steps[key],
    key,
    isDone: isDone(overview),
  }))

const needsPhoto = (car) => car.status === 'active' && !car.photo_paths?.length

/** The changes that would make a company's cars easier to choose. Each leads to where it is made. */
export function growthTips(vehicles, company) {
  const text = copy.operatorConsole.today.tips
  const bare = vehicles.filter(needsPhoto).length
  const offersNone = !company.offers_dropoff && !company.offers_pickup
  return [
    ...(bare ? [{ key: 'photos', ...text.photos, title: text.photos.title(bare) }] : []),
    ...(offersNone ? [{ key: 'handover', ...text.handover }] : []),
  ]
}
