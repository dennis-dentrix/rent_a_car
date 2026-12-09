import AdminMoreLink from '@/components/AdminMoreLink'
import AdminPage from '@/components/AdminPage'
import Alert from '@/components/Alert'
import BackLink from '@/components/BackLink'
import DeletedCars from '@/components/DeletedCars'
import { copy } from '@/copy/en'
import { nextPageHref } from '@/lib/admin-format'
import { consoleGet, requireOperator } from '@/lib/console'

const text = copy.consoleUi.fleet.deleted

export const metadata = { title: text.title }

export default async function ConsoleDeletedCarsPage({ searchParams }) {
  const { cursor } = await searchParams
  const { token } = await requireOperator()
  const { data, meta, error } = await consoleGet('/operator/vehicles/deleted', token, { cursor })
  if (error) return <Alert tone="error" title={copy.admin.loadError} />
  return (
    <AdminPage title={text.title} subtitle={text.subtitle}>
      <BackLink href="/console/fleet">← {text.back}</BackLink>
      <DeletedCars cars={data} />
      <AdminMoreLink href={nextPageHref('/console/fleet/deleted', {}, meta?.next_cursor)}>
        {copy.adminSetup.more}
      </AdminMoreLink>
    </AdminPage>
  )
}
