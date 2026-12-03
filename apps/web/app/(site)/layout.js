import PublicShell from '@/components/PublicShell'
import { getListedClasses, getLocations } from '@/lib/catalogue'
import { getCompanies } from '@/lib/companies'
import { carMenuColumns } from '@/lib/nav'
import { buildSuggestions } from '@/lib/suggestions'

// The header search suggests car types and places from the API (cached); services come from the shared list.
export default async function SiteLayout({ children }) {
  const [classes, locations, companies] = await Promise.all([
    getListedClasses(),
    getLocations(),
    getCompanies(),
  ])
  const suggestions = buildSuggestions({
    classes: classes.data ?? [],
    locations: locations.data ?? [],
  })
  const carMenu = carMenuColumns({ classes: classes.data, companies: companies.data })
  return (
    <PublicShell suggestions={suggestions} carMenu={carMenu}>
      {children}
    </PublicShell>
  )
}
