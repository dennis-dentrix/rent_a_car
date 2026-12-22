import { isSecondFactorPaused } from '../second-factor.js'
import { describe, expect, it } from 'vitest'
import {
  authCodeSchema,
  emailCodeSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  signUpSchema,
} from './accounts.js'

const signUp = {
  full_name: 'Amina Otieno',
  email: 'amina@example.com',
  password: 'longenough1',
  confirm_password: 'longenough1',
  accept_terms: true,
}

describe('the sign-in forms', () => {
  it('accepts a sign-up with a name, an email, and a password of 8 to 72 characters', () => {
    expect(signUpSchema.safeParse(signUp).success).toBe(true)
  })

  it.each([
    ['a short password', { ...signUp, password: 'short', confirm_password: 'short' }, 'password'],
    [
      'a confirmation that differs',
      { ...signUp, confirm_password: 'longenough2' },
      'confirm_password',
    ],
    [
      'a password past 72 characters',
      { ...signUp, password: 'x'.repeat(73), confirm_password: 'x'.repeat(73) },
      'password',
    ],
    ['a one-letter name', { ...signUp, full_name: 'A' }, 'full_name'],
    ['an address with no @', { ...signUp, email: 'amina.example.com' }, 'email'],
    ['terms not accepted', { ...signUp, accept_terms: false }, 'accept_terms'],
  ])('refuses %s, naming the field', (_name, input, field) => {
    const result = signUpSchema.safeParse(input)
    expect(result.error?.issues[0].path).toEqual([field])
  })

  it('refuses a role in the sign-up, because the database makes every sign-up a customer', () => {
    expect(signUpSchema.safeParse({ ...signUp, role: 'admin' }).success).toBe(false)
  })

  it('asks for only an email to send a reset link', () => {
    expect(forgotPasswordSchema.safeParse({ email: 'a@example.com' }).success).toBe(true)
    expect(forgotPasswordSchema.safeParse({}).success).toBe(false)
  })

  it('takes an emailed code of eight digits, and no shorter one', () => {
    expect(emailCodeSchema.parse({ code: '1234 5678' }).code).toBe('12345678')
    expect(emailCodeSchema.safeParse({ code: '123456' }).success).toBe(false)
  })

  it('takes a six-digit code with or without a space, and nothing else', () => {
    expect(authCodeSchema.parse({ code: '123 456' }).code).toBe('123456')
    expect(authCodeSchema.safeParse({ code: '12345' }).success).toBe(false)
    expect(authCodeSchema.safeParse({ code: '12345a' }).success).toBe(false)
  })
})

describe('pausing the authenticator code', () => {
  it('needs the switch, and never works in production', () => {
    expect(isSecondFactorPaused({ PAUSE_SECOND_FACTOR: 'true' })).toBe(true)
    expect(isSecondFactorPaused({})).toBe(false)
    expect(isSecondFactorPaused({ PAUSE_SECOND_FACTOR: 'true', NODE_ENV: 'production' })).toBe(
      false,
    )
  })
})

describe('a new password after a reset link', () => {
  it('may be as long as 72 characters', () => {
    const longest = 'x'.repeat(72)
    const typed = { password: longest, confirm_password: longest }
    expect(resetPasswordSchema.safeParse(typed).success).toBe(true)
  })

  it('is typed twice, the same both times', () => {
    const typed = { password: 'longenough1', confirm_password: 'longenough2' }
    const { error } = resetPasswordSchema.safeParse(typed)
    expect(error.issues[0].path).toEqual(['confirm_password'])
    expect(resetPasswordSchema.safeParse({ password: 'longenough1' }).success).toBe(false)
  })
})
