import { redirect } from 'next/navigation'
import { signInAction } from '@/app/auth/actions'
import AuthForm from '@/components/AuthForm'
import AuthLink from '@/components/AuthLink'
import AuthNotice from '@/components/AuthNotice'
import Button from '@/components/Button'
import LargeTitle from '@/components/LargeTitle'
import TripReminder from '@/components/TripReminder'
import { copy } from '@/copy/en'
import { signInFields } from '@/lib/auth/fields'
import { landingFor } from '@/lib/auth/roles'
import { getCurrentUser } from '@/lib/auth/session'
import { safeNext } from '@/lib/auth/token'
import { bookingLink } from '@/lib/booking-link'

const text = copy.auth.signIn

// Someone on the way to a booking is most likely new, so creating an account is a button for them.
function SignUpPrompt({ href, isBooking }) {
  if (isBooking) {
    return (
      <Button href={href} variant="tonal" isFullWidth>
        {copy.booking.reminder.newHere}
      </Button>
    )
  }
  return (
    <p className="text-callout text-label-2">
      {text.noAccount} <AuthLink href={href}>{text.createAccount}</AuthLink>
    </p>
  )
}

export default async function SignInPage({ searchParams }) {
  const { next, notice } = await searchParams
  const user = await getCurrentUser()
  if (user) redirect(landingFor(user.profile.role, safeNext(next, '')))
  const around = next ? `?next=${encodeURIComponent(safeNext(next, ''))}` : ''
  return (
    <>
      <TripReminder next={next} />
      <LargeTitle subtitle={text.subtitle}>{text.title}</LargeTitle>
      <div className="flex flex-col gap-4">
        <AuthNotice name={notice} />
        <AuthForm
          action={signInAction}
          fields={signInFields}
          hidden={{ next: safeNext(next, '') }}
          submitLabel={text.submit}
        />
        <p className="text-callout">
          <AuthLink href="/auth/forgot">{text.forgot}</AuthLink>
        </p>
        <SignUpPrompt href={`/auth/sign-up${around}`} isBooking={Boolean(bookingLink(next))} />
        <p className="text-callout text-label-2">
          {text.forCompanies} <AuthLink href="/auth/operator">{text.createCompany}</AuthLink>
        </p>
      </div>
    </>
  )
}
