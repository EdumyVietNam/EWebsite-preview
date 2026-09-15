import { describe, expect, it } from 'vitest'
import {
  AuthRole,
  decodeAccessToken,
  isAccessTokenFresh,
} from '@/shared/auth'
import { createTestToken } from './test-token'

const ASP_NET_ROLE_CLAIM =
  'http://schemas.microsoft.com/ws/2008/06/identity/claims/role'

describe('JWT claims', () => {
  it('decodes string, array, and ASP.NET role claims', () => {
    expect(
      decodeAccessToken(createTestToken({ role: AuthRole.Admin }))?.roles,
    ).toEqual([AuthRole.Admin])
    expect(
      decodeAccessToken(
        createTestToken({ role: [AuthRole.Instructor, AuthRole.User] }),
      )?.roles,
    ).toEqual([AuthRole.Instructor, AuthRole.User])
    expect(
      decodeAccessToken(
        createTestToken({
          role: AuthRole.Maintainer,
          roleClaim: ASP_NET_ROLE_CLAIM,
        }),
      )?.roles,
    ).toEqual([AuthRole.Maintainer])
  })

  it('rejects malformed or incomplete tokens', () => {
    expect(decodeAccessToken('not-a-token')).toBeNull()
    expect(decodeAccessToken(createTestToken({ userId: '' }))).toBeNull()
  })

  it('uses a 30-second expiration safety window', () => {
    const now = Date.now()
    const fresh = decodeAccessToken(
      createTestToken({ expiresAt: Math.floor(now / 1_000) + 60 }),
    )
    const expiring = decodeAccessToken(
      createTestToken({ expiresAt: Math.floor(now / 1_000) + 20 }),
    )

    expect(fresh && isAccessTokenFresh(fresh, now)).toBe(true)
    expect(expiring && isAccessTokenFresh(expiring, now)).toBe(false)
  })
})
