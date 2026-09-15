import { describe, expect, it } from 'vitest'
import {
  AuthRole,
  AuthorizationPolicy,
  canAccessPolicy,
  getRouteAccessDecision,
} from '@/shared/auth'

describe('role authorization', () => {
  it('matches the backend authorization policies', () => {
    expect(canAccessPolicy([AuthRole.Admin], AuthorizationPolicy.AdminOnly)).toBe(true)
    expect(canAccessPolicy([AuthRole.Maintainer], AuthorizationPolicy.AdminOrMaintainer)).toBe(true)
    expect(canAccessPolicy([AuthRole.User], AuthorizationPolicy.AdminOrMaintainer)).toBe(false)
    expect(canAccessPolicy([AuthRole.Instructor], AuthorizationPolicy.AdminOrInstructor)).toBe(true)
  })

  it('returns the correct route decision for each session state', () => {
    expect(getRouteAccessDecision('hydrating', [])).toBe('loading')
    expect(getRouteAccessDecision('refreshing', [])).toBe('loading')
    expect(getRouteAccessDecision('anonymous', [])).toBe('login')
    expect(getRouteAccessDecision('authenticated', [AuthRole.User])).toBe('allow')
    expect(
      getRouteAccessDecision(
        'authenticated',
        [AuthRole.User],
        AuthorizationPolicy.AdminOnly,
      ),
    ).toBe('not-found')
  })
})
