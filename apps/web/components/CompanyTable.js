import { formatFullDate } from '@fika/shared'
import CompanyStanding from '@/components/CompanyStanding'
import DataTable from '@/components/DataTable'
import { copy } from '@/copy/en'

const text = copy.adminCompanies

const figure = (key, render) => ({
  key,
  label: text.columns[key],
  isEnd: true,
  render: (company) => <span className="num">{render(company)}</span>,
})

const COLUMNS = [
  {
    key: 'company',
    label: text.columns.company,
    render: (company) => (
      <span className="flex flex-col">
        <span className="font-bold">{company.business_name}</span>
        <span className="text-meta text-label-2">
          {[company.email, company.phone].filter(Boolean).join(' · ')}
        </span>
      </span>
    ),
  },
  {
    key: 'status',
    label: text.columns.status,
    render: (company) => <CompanyStanding status={company.status} />,
  },
  figure('cars', (company) => text.cars(company.cars_active, company.cars_total)),
  figure('open', (company) => company.bookings_open),
  figure('completed', (company) => company.hires_completed),
  figure('rating', (company) => text.rating(company.rating_average, company.rating_count)),
  figure('joined', (company) => formatFullDate(company.created_at)),
]

/** The companies as a table. Each row opens the company. */
export default function CompanyTable({ companies }) {
  return (
    <DataTable
      columns={COLUMNS}
      rows={companies}
      getRowId={(company) => company.id}
      getRowHref={(company) => `/admin/operators/${company.id}`}
    />
  )
}
