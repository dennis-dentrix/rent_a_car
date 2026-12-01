import AdminPage from '@/components/AdminPage'
import Alert from '@/components/Alert'
import Button from '@/components/Button'
import CompanyOutcomes from '@/components/CompanyOutcomes'
import ConsoleStatus from '@/components/ConsoleStatus'
import DeviceAlertsButton from '@/components/DeviceAlertsButton'
import GrowthTips from '@/components/GrowthTips'
import LivePoll from '@/components/LivePoll'
import SetupChecklist from '@/components/SetupChecklist'
import TodayFigures from '@/components/TodayFigures'
import TodayHandovers from '@/components/TodayHandovers'
import TodayMessages from '@/components/TodayMessages'
import TodayRequests from '@/components/TodayRequests'
import { copy } from '@/copy/en'
import { consoleGet, requireOperator } from '@/lib/console'

const text = copy.today

export const metadata = { title: copy.operatorConsole.meta.title }

// The company's first page: who is waiting for an answer, then the cars changing hands today.
export default async function ConsolePage() {
  const { token } = await requireOperator()
  const [{ data, error }, conversations, outcomes] = await Promise.all([
    consoleGet('/operator/overview', token),
    consoleGet('/messages', token),
    consoleGet('/operator/booking-outcomes', token),
  ])
  if (error) return <Alert tone="error" title={copy.admin.loadError} />
  const waiting = data.requests.length
  // Nothing can be added before the admin's approval, so the page does not ask for it.
  const isApproved = data.company.status === 'approved'
  return (
    <AdminPage
      eyebrow={data.company.business_name}
      title={text.title}
      subtitle={waiting ? text.waiting(waiting) : text.quiet}
      actions={
        isApproved && (
          <Button href="/console/fleet" variant="tonal">
            {text.addCar}
          </Button>
        )
      }
    >
      <ConsoleStatus company={data.company} />
      {/* Someone waiting comes first: requests, then messages, then the day's cars. */}
      <TodayRequests requests={data.requests} />
      <TodayMessages conversations={conversations.data ?? []} />
      <TodayHandovers handovers={data.handovers} />
      <TodayFigures overview={data} />
      <CompanyOutcomes figures={outcomes.data ?? null} />
      <GrowthTips token={token} />
      {isApproved && <SetupChecklist overview={data} />}
      <DeviceAlertsButton />
      <LivePoll />
    </AdminPage>
  )
}
