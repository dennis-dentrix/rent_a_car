import { describe, expect, it } from 'vitest'
import { isExpiring, isFromRecentEmailLink, isRenewable, readClaims, safeNext } from './token.js'

const tokenWith = (claims) =>
  `header.${Buffer.from(JSON.stringify(claims)).toString('base64url')}.signature`

describe('readClaims', () => {
  it('reads the end time and the assurance level', () => {
    expect(readClaims(tokenWith({ exp: 100, aal: 'aal2', sub: 'u1' }))).toEqual({
      exp: 100,
      aal: 'aal2',
      sub: 'u1',
    })
  })

  it('gives null for something that is not a token, or has no end time', () => {
    expect(readClaims('nonsense')).toBeNull()
    expect(readClaims(tokenWith({ aal: 'aal1' }))).toBeNull()
  })
})

describe('isExpiring', () => {
  const now = 1_000_000
  it('is true once the token ends within the margin, and when there is no token', () => {
    expect(isExpiring({ exp: now / 1000 + 30 }, now)).toBe(true)
    expect(isExpiring(null, now)).toBe(true)
  })

  it('is false while the token has time left', () => {
    expect(isExpiring({ exp: now / 1000 + 600 }, now)).toBe(false)
  })
})

describe('isRenewable', () => {
  const now = 1_000_000
  const ended = { exp: now / 1000 - 5 }

  it('is true for an ended session that still holds its refresh token', () => {
    expect(isRenewable({ claims: ended, refreshToken: 'r' }, now)).toBe(true)
  })

  it('is false without a refresh token, and while the access token is in date', () => {
    expect(isRenewable({ claims: ended }, now)).toBe(false)
    expect(isRenewable({ claims: { exp: now / 1000 + 600 }, refreshToken: 'r' }, now)).toBe(false)
  })
})

describe('isFromRecentEmailLink', () => {
  const now = 10_000_000
  const signedInBy = (method, secondsAgo) => ({
    amr: [{ method, timestamp: now / 1000 - secondsAgo }],
  })

  it('is true shortly after a link from an email was used', () => {
    expect(isFromRecentEmailLink(signedInBy('otp', 60), now)).toBe(true)
  })

  it.each([
    ['a password sign-in', signedInBy('password', 60)],
    ['a link used long ago', signedInBy('otp', 3600)],
    ['no session', null],
  ])('is false for %s', (_name, claims) => {
    expect(isFromRecentEmailLink(claims, now)).toBe(false)
  })
})

describe('safeNext', () => {
  it('keeps a page on this site', () => {
    expect(safeNext('/admin/posts?page=2')).toBe('/admin/posts?page=2')
  })

  it('keeps the new-password page, which a code may be asked for on the way to', () => {
    expect(safeNext('/auth/reset')).toBe('/auth/reset')
  })

  it.each([
    ['another site', 'https://evil.example/x'],
    ['a protocol-relative address', '//evil.example'],
    ['a sign-in page', '/auth/verify'],
    ['nothing', undefined],
  ])('falls back for %s', (_name, value) => {
    expect(safeNext(value, '/account')).toBe('/account')
  })
})
