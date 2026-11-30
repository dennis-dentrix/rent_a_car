import InsetList from '@/components/InsetList'
import { copy } from '@/copy/en'
import { consoleGet } from '@/lib/console'
import { growthTips } from '@/lib/setup-steps'

/** What would bring this company more bookings. Nothing is shown when there is nothing to change. */
export default async function GrowthTips({ token }) {
  const [vehicles, company] = await Promise.all([
    consoleGet('/operator/vehicles', token, { limit: 100 }),
    consoleGet('/operator/company', token),
  ])
  if (!vehicles.data || !company.data) return null
  const items = growthTips(vehicles.data, company.data).map(({ key, title, hint, href }) => ({
    id: key,
    title,
    detail: hint,
    href,
  }))
  if (!items.length) return null
  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-section">{copy.operatorConsole.today.tipsTitle}</h2>
      <InsetList items={items} />
    </section>
  )
}
