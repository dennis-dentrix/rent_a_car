import { EMAIL_CODE_LENGTH } from '@fika/shared'
import { copy } from '@/copy/en'

// What each sign-in form asks for. The form component draws any of them; the server action checks the answers.
const text = copy.auth

const email = { name: 'email', label: text.signIn.email, type: 'email', autoComplete: 'email' }

export const signInFields = [
  email,
  {
    name: 'password',
    label: text.signIn.password,
    type: 'password',
    autoComplete: 'current-password',
  },
]

const passwordPair = [
  {
    name: 'password',
    label: text.signIn.password,
    type: 'password',
    autoComplete: 'new-password',
    helper: text.signUp.passwordHelper,
  },
  {
    name: 'confirm_password',
    label: text.signUp.confirmPassword,
    type: 'password',
    autoComplete: 'new-password',
  },
]

// A box to tick rather than something to type.
const terms = { name: 'accept_terms', type: 'consent' }

const companyName = {
  name: 'business_name',
  label: text.operatorSignUp.businessName,
  autoComplete: 'organization',
}

export const signUpFields = [
  { name: 'full_name', label: text.signUp.fullName, autoComplete: 'name' },
  email,
  ...passwordPair,
  terms,
]

export const operatorSignUpFields = [
  companyName,
  { name: 'full_name', label: text.operatorSignUp.yourName, autoComplete: 'name' },
  { name: 'phone', label: text.operatorSignUp.phone, type: 'tel', autoComplete: 'tel' },
  email,
  ...passwordPair,
  terms,
]

export const companyFields = [
  companyName,
  {
    name: 'phone',
    label: text.operatorCompany.phoneOptional,
    type: 'tel',
    autoComplete: 'tel',
    required: false,
  },
]

export const forgotFields = [email]

const settingsText = copy.settings

export const profileFields = [
  { name: 'full_name', label: settingsText.profile.fullName, autoComplete: 'name' },
  {
    name: 'phone',
    label: settingsText.profile.phone,
    type: 'tel',
    autoComplete: 'tel',
    required: false,
  },
]

// A password that replaces an old one, typed twice. Settings and the reset link ask for the same two.
const replacementPair = [
  {
    name: 'password',
    label: settingsText.security.password.next,
    type: 'password',
    autoComplete: 'new-password',
    helper: text.signUp.passwordHelper,
  },
  {
    name: 'confirm_password',
    label: settingsText.security.password.confirm,
    type: 'password',
    autoComplete: 'new-password',
  },
]

export const changePasswordFields = [
  {
    name: 'current_password',
    label: settingsText.security.password.current,
    type: 'password',
    autoComplete: 'current-password',
  },
  ...replacementPair,
]

export const resetFields = replacementPair

// A code is typed once and sent as soon as the last digit is in, so it is drawn large and spaced, and focused on arrival.
const codeField = (digits, label) => [
  {
    name: 'code',
    label,
    inputMode: 'numeric',
    autoComplete: 'one-time-code',
    pattern: '[0-9 ]*',
    // Room for one space, as apps and emails often show a code in two halves.
    maxLength: digits + 1,
    codeLength: digits,
  },
]

export const codeFields = codeField(6, text.code)
export const emailCodeFields = codeField(EMAIL_CODE_LENGTH, text.emailCode)

/** The errors of a failed check, as { field: message }, for showing under each field. */
export const fieldErrors = (zodError) =>
  Object.fromEntries(zodError.issues.map((issue) => [issue.path[0], issue.message]))
