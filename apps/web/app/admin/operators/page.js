import AdminFilters from '@/components/AdminFilters'
import AdminMoreLink from '@/components/AdminMoreLink'
import AdminPage from '@/components/AdminPage'
import CompanyTable from '@/components/CompanyTable'
import CompanySearch from '@/components/CompanySearch'
import EmptyState from '@/components/EmptyState'
import Panel from '@/components/Panel'
import { Building2 } from '@/components/icons'
import { copy } from '@/copy/en'
import { adminGet, requireAdmin } from '@/lib/admin'
import { nextPageHref } from '@/lib/admin-format'

const text = copy.adminCompanies
const BASE = '/admin/operators'

export const metadata = { title: text.meta.title }

// A pill for everyone, and one for each standing with how many are in it.
function filterOptions(counts) {
  const standings = Object.entries(text.statuses).map(([value, label]) => ({
    value,
    label: counts ? text.filter(label, counts[value]) : label,
  }))
  return [{ value: '', label: text.all }, ...standings]
}

function Companies({ rows }) {
  if (!rows?.length) return <EmptyState variant="card" icon={Building2} title={text.empty} />
  return (
    <Panel isFlush>
      <CompanyTable companies={rows} />
    </Panel>
  )
}

export default async function AdminCompaniesPage({ searchParams }) {
  const { status: asked, q, cursor } = await searchParams
  const status = asked in text.statuses ? asked : undefined
  const { token } = await requireAdmin()
  const [list, summary] = await Promise.all([
    adminGet(BASE, token, { status, q, cursor }),
    adminGet(`${BASE}/summary`, token),
  ])
  const kept = { ...(status && { status }), ...(q && { q }) }
  return (
    <AdminPage title={text.title} subtitle={text.subtitle} hasError={Boolean(list.error)}>
      <AdminFilters
        base={BASE}
        name="status"
        current={status}
        options={filterOptions(summary.data)}
      />
      <CompanySearch action={BASE} status={status} words={q} />
      {!list.error && <Companies rows={list.data} />}
      <AdminMoreLink href={nextPageHref(BASE, kept, list.meta?.next_cursor)}>
        {text.more}
      </AdminMoreLink>
    </AdminPage>
  )
}
