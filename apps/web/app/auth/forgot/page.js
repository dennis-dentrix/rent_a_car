import { forgotPasswordAction, resendResetLinkAction } from '@/app/auth/actions'
import AuthForm from '@/components/AuthForm'
import AuthLink from '@/components/AuthLink'
import LargeTitle from '@/components/LargeTitle'
import { copy } from '@/copy/en'
import { forgotFields } from '@/lib/auth/fields'
import { RESET_RESEND_SECONDS } from '@/lib/auth/resend'

const text = copy.auth.forgot

export const metadata = { title: text.meta.title }

export default function ForgotPasswordPage() {
  return (
    <>
      <LargeTitle subtitle={text.subtitle}>{text.title}</LargeTitle>
      <div className="flex flex-col gap-4">
        <AuthForm
          action={forgotPasswordAction}
          fields={forgotFields}
          submitLabel={text.submit}
          sent={{
            title: text.sentTitle,
            text: text.sentText,
            resend: {
              action: resendResetLinkAction,
              kind: 'forgot',
              cooldown: RESET_RESEND_SECONDS,
            },
          }}
        />
        <p className="text-callout">
          <AuthLink href="/auth">{text.back}</AuthLink>
        </p>
      </div>
    </>
  )
}
