import { brand } from '@fika/shared'
import { button, codeBox, emailPage, link, paragraph, smallPrint } from './email-layout.js'

// The emails Supabase Auth sends. Their files in supabase/templates are generated from here (see the test) and
// pasted into the dashboard with these subjects. The {{ }} marks are filled in by Supabase.

const SITE = '{{ .SiteURL }}'
// How long supabase/config.toml says a code or link works. The hosted project must be set to match.
const LASTS = '30 minutes'

const confirmPage = (type) => `${SITE}/auth/confirm?token_hash={{ .TokenHash }}&type=${type}`

// An email asking the reader to do one thing: say why, give the button or code, and what ignoring it means.
const ask = ({ subject, heading = subject, lead, action, otherwise }) => ({
  subject,
  heading,
  blocks: [paragraph(lead), action, smallPrint(otherwise)],
})

// A notice that something on the account changed.
const notice = (subject, line) => ({
  subject,
  heading: subject,
  blocks: [
    paragraph(line),
    paragraph('If this was you, there is nothing to do.'),
    paragraph(
      `If it was not, ${link(`${SITE}/auth/forgot`, 'reset your password now')} and check that your email account is secure.`,
    ),
  ],
})

export const AUTH_EMAILS = {
  confirmation: ask({
    subject: `Your ${brand.name} verification code`,
    heading: 'Confirm your email address',
    lead: 'Enter this code on the page you were on.',
    action: codeBox('{{ .Token }}'),
    otherwise: `The code works for ${LASTS}. If you did not create an account, you can ignore this email.`,
  }),
  invite: ask({
    subject: `You have been invited to ${brand.name}`,
    // A rental company's invitation carries its name; the platform's own does not.
    lead: `Join the {{ if .Data.company }}{{ .Data.company }} team on ${brand.name}{{ else }}${brand.name} team{{ end }}. The link works once and expires in ${LASTS}.`,
    action: button(confirmPage('invite'), 'Accept the invitation'),
    otherwise: 'If you were not expecting this, you can ignore this email.',
  }),
  recovery: ask({
    subject: `Reset your ${brand.name} password`,
    heading: 'Reset your password',
    lead: `We got a request to reset the password for this account. The link works once and expires in ${LASTS}.`,
    action: button(confirmPage('recovery'), 'Choose a new password'),
    otherwise:
      'If you did not ask for this, you can ignore this email. Your password stays the same.',
  }),
  magic_link: ask({
    subject: 'Your sign-in link',
    lead: `Open the link to sign in. It works once and expires in ${LASTS}.`,
    action: button('{{ .ConfirmationURL }}', 'Sign in'),
    otherwise: 'If you did not ask for this, you can ignore this email.',
  }),
  email_change: ask({
    subject: 'Confirm your new email address',
    lead: 'Confirm {{ .NewEmail }} as your new email address.',
    action: button('{{ .ConfirmationURL }}', 'Confirm the new address'),
    otherwise: 'If you did not ask for this change, you can ignore this email.',
  }),
  reauthentication: ask({
    subject: '{{ .Token }} is your verification code',
    heading: 'Your verification code',
    lead: 'Use this code to confirm it is you.',
    action: codeBox('{{ .Token }}'),
    otherwise: `The code works for ${LASTS}.`,
  }),
  password_changed: notice(
    'Your password was changed',
    'The password for the account {{ .Email }} has just been changed.',
  ),
  email_changed: notice(
    'Your email address was changed',
    'The email address for your account was changed from {{ .OldEmail }} to {{ .Email }}.',
  ),
  phone_changed: notice(
    'Your phone number was changed',
    'The phone number for your account was changed from {{ .OldPhone }} to {{ .Phone }}.',
  ),
  identity_linked: notice(
    'A new sign-in method was added',
    'Your {{ .Provider }} account can now be used to sign in as {{ .Email }}.',
  ),
  identity_unlinked: notice(
    'A sign-in method was removed',
    'Your {{ .Provider }} account can no longer be used to sign in as {{ .Email }}.',
  ),
  mfa_enrolled: notice(
    'A verification method was added',
    'The verification method {{ .FactorType }} was added to your account.',
  ),
  mfa_unenrolled: notice(
    'A verification method was removed',
    'The verification method {{ .FactorType }} was removed from your account.',
  ),
}

/** The HTML of one Supabase Auth email, by its key above. */
export const renderAuthEmail = (name) => emailPage({ site: SITE, ...AUTH_EMAILS[name] })
