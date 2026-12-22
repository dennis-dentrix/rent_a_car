import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { resendCodeAction, verifyEmailAction } from '@/app/auth/actions'
import AuthForm from '@/components/AuthForm'
import AuthLink from '@/components/AuthLink'
import LargeTitle from '@/components/LargeTitle'
import ResendCode from '@/components/ResendCode'
import { copy } from '@/copy/en'
import { readPendingEmail } from '@/lib/auth/cookies'
import { emailCodeFields } from '@/lib/auth/fields'
import { SIGN_UP_RESEND_SECONDS } from '@/lib/auth/resend'
import { safeNext } from '@/lib/auth/token'

const text = copy.auth.verifyEmail

export const metadata = { title: text.meta.title }

// The step after creating an account: the code that was emailed confirms the address and signs the person in.
export default async function VerifyEmailPage({ searchParams }) {
  const { next } = await searchParams
  const email = readPendingEmail(await cookies())
  if (!email) redirect('/auth/sign-up')
  return (
    <>
      <LargeTitle subtitle={text.subtitle(email)}>{text.title}</LargeTitle>
      <div className="flex flex-col gap-4">
        <AuthForm
          action={verifyEmailAction}
          fields={emailCodeFields}
          hidden={{ next: safeNext(next, '') }}
          submitLabel={text.submit}
        />
        <ResendCode
          action={resendCodeAction}
          kind="verifyEmail"
          cooldown={SIGN_UP_RESEND_SECONDS}
        />
        <p className="text-center text-callout">
          <AuthLink href="/auth/sign-up">{text.wrongEmail}</AuthLink>
        </p>
      </div>
    </>
  )
}
