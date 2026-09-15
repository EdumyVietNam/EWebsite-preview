import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  ensureAuthSession,
  initializeAuthSession,
} from '@/app/providers/auth-session'
import { AuthRole } from '@/shared/auth'
import { useAuthStore } from '@/shared/stores'
import { createTestToken } from '@/shared/auth/__tests__/test-token'

const resetStore = () =>
  useAuthStore.setState({
    accessToken: null,
    refreshToken: null,
    claims: null,
    roles: [],
    sessionStatus: 'hydrating',
  })

describe('auth session bootstrap', () => {
  afterEach(() => {
    resetStore()
    vi.restoreAllMocks()
  })

  it('restores fresh access-token claims without refreshing', async () => {
    const accessToken = createTestToken({ role: AuthRole.Instructor })
    useAuthStore.setState({
      accessToken,
      refreshToken: 'refresh-1',
      sessionStatus: 'hydrating',
    })
    const refresh = vi.fn()

    await initializeAuthSession(refresh)

    expect(refresh).not.toHaveBeenCalled()
    expect(useAuthStore.getState()).toMatchObject({
      sessionStatus: 'authenticated',
      roles: [AuthRole.Instructor],
    })
  })

  it('refreshes an expired session once across concurrent initialization', async () => {
    useAuthStore.setState({
      accessToken: createTestToken({ expiresAt: 1 }),
      refreshToken: 'refresh-1',
      sessionStatus: 'hydrating',
    })
    const nextAccessToken = createTestToken({ role: AuthRole.Admin })
    const refresh = vi.fn(async () => ({
      accessToken: nextAccessToken,
      refreshToken: 'refresh-2',
      expiresIn: 3_600,
    }))

    await Promise.all([
      ensureAuthSession(refresh),
      ensureAuthSession(refresh),
    ])

    expect(refresh).toHaveBeenCalledOnce()
    expect(refresh).toHaveBeenCalledWith('refresh-1')
    expect(useAuthStore.getState()).toMatchObject({
      accessToken: nextAccessToken,
      refreshToken: 'refresh-2',
      roles: [AuthRole.Admin],
      sessionStatus: 'authenticated',
    })
  })

  it('clears the session when refresh fails', async () => {
    useAuthStore.setState({
      accessToken: 'malformed',
      refreshToken: 'refresh-1',
      sessionStatus: 'hydrating',
    })

    await initializeAuthSession(() => Promise.reject(new Error('failed')))

    expect(useAuthStore.getState()).toMatchObject({
      accessToken: null,
      refreshToken: null,
      roles: [],
      sessionStatus: 'anonymous',
    })
  })
})
