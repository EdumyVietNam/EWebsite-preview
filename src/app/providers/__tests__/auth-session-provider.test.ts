import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  ensureAuthSession,
  initializeAuthSession,
} from '@/app/providers/auth-session'
import { AuthRole, type CurrentUser } from '@/shared/auth'
import { GeneralStatus } from '@/shared/constants'
import { useAuthStore } from '@/shared/stores'
import { createTestToken } from '@/shared/auth/__tests__/test-token'

const currentUser: CurrentUser = {
  id: 'user-1',
  userName: 'instructor',
  email: 'instructor@edumy.test',
  emailConfirmed: true,
  phoneNumber: null,
  phoneNumberConfirmed: false,
  fullName: 'Edumy Instructor',
  avatarUrl: null,
  dateOfBirth: null,
  gender: null,
  address: null,
  provinceId: null,
  roles: [AuthRole.Instructor],
  status: GeneralStatus.Active,
  isGoogleLinked: false,
  twoFactorEnabled: false,
  lockoutEnabled: false,
  lockoutEnd: null,
  lastLoginAt: null,
  createdAt: '2026-01-01T00:00:00Z',
  updatedAt: null,
}

const resetStore = () =>
  useAuthStore.setState({
    accessToken: null,
    refreshToken: null,
    claims: null,
    roles: [],
    currentUser: null,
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
    const loadUser = vi.fn(async () => currentUser)

    await initializeAuthSession(refresh, loadUser)

    expect(refresh).not.toHaveBeenCalled()
    expect(loadUser).toHaveBeenCalledOnce()
    expect(useAuthStore.getState()).toMatchObject({
      sessionStatus: 'authenticated',
      roles: [AuthRole.Instructor],
      currentUser,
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
    const loadUser = vi.fn(async () => currentUser)

    await Promise.all([
      ensureAuthSession(refresh, loadUser),
      ensureAuthSession(refresh, loadUser),
    ])

    expect(refresh).toHaveBeenCalledOnce()
    expect(loadUser).toHaveBeenCalledOnce()
    expect(refresh).toHaveBeenCalledWith('refresh-1')
    expect(useAuthStore.getState()).toMatchObject({
      accessToken: nextAccessToken,
      refreshToken: 'refresh-2',
      roles: [AuthRole.Admin],
      currentUser,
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
      currentUser: null,
      sessionStatus: 'anonymous',
    })
  })

  it('clears the session when loading the current user fails', async () => {
    const accessToken = createTestToken({ role: AuthRole.User })
    useAuthStore.setState({
      accessToken,
      refreshToken: 'refresh-1',
      sessionStatus: 'hydrating',
    })

    await initializeAuthSession(
      vi.fn(),
      () => Promise.reject(new Error('Unable to load current user')),
    )

    expect(useAuthStore.getState()).toMatchObject({
      accessToken: null,
      refreshToken: null,
      currentUser: null,
      sessionStatus: 'anonymous',
    })
  })
})
