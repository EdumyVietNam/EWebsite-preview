import { beforeEach, describe, expect, it, vi } from 'vitest'

interface AuthState {
  accessToken: string | null
  claims: { userId: string } | null
}

interface LogoutMutationOptions {
  mutationKey: readonly unknown[]
  mutationFn: () => Promise<unknown>
  onSettled: () => Promise<void>
}

const mocks = vi.hoisted(() => ({
  authState: {
    accessToken: 'access-token',
    claims: { userId: 'user-1' },
  } as AuthState,
  buildPath: vi.fn((pathname: string) => `/vi${pathname}`),
  cancelQueries: vi.fn<() => Promise<void>>(),
  clearAuthTokens: vi.fn(),
  clearCache: vi.fn(),
  mutationOptions: null as LogoutMutationOptions | null,
  mutate: vi.fn(),
  navigate: vi.fn(),
}))

vi.mock('@tanstack/react-query', () => ({
  useMutation: (options: LogoutMutationOptions) => {
    mocks.mutationOptions = options
    return { isPending: false, mutate: mocks.mutate }
  },
  useQueryClient: () => ({
    cancelQueries: mocks.cancelQueries,
    clear: mocks.clearCache,
  }),
}))

vi.mock('@/shared/stores', () => ({
  clearAuthTokens: mocks.clearAuthTokens,
  useAuthStore: {
    getState: () => mocks.authState,
  },
}))

vi.mock('@/shared/hooks/use-locale-router', () => ({
  useLocaleRouter: () => ({
    buildPath: mocks.buildPath,
    navigate: mocks.navigate,
  }),
}))

import { authMutationKeys } from '@/shared/api'
import { useLogout } from '@/shared/hooks/use-logout'

const getMutationOptions = () => {
  if (!mocks.mutationOptions) {
    throw new Error('useLogout has not configured its mutation')
  }

  return mocks.mutationOptions
}

describe('useLogout', () => {
  beforeEach(() => {
    mocks.authState = {
      accessToken: 'access-token',
      claims: { userId: 'user-1' },
    }
    mocks.mutationOptions = null
    vi.clearAllMocks()
    mocks.cancelQueries.mockResolvedValue(undefined)
  })

  it('revokes the latest authenticated session', async () => {
    const revokeSession = vi.fn<(_: string) => Promise<void>>()
    const result = useLogout({ revokeSession })

    expect(getMutationOptions().mutationKey).toEqual(authMutationKeys.logout())
    await getMutationOptions().mutationFn()
    result.logout()

    expect(revokeSession).toHaveBeenCalledWith('user-1')
    expect(mocks.mutate).toHaveBeenCalledOnce()
    expect(result.isLoggingOut).toBe(false)
  })

  it('skips server revocation when the local session is incomplete', async () => {
    const revokeSession = vi.fn<(_: string) => Promise<void>>()
    mocks.authState = { accessToken: null, claims: { userId: 'user-1' } }
    useLogout({ revokeSession })

    await getMutationOptions().mutationFn()

    expect(revokeSession).not.toHaveBeenCalled()
  })

  it('always clears local auth and cache before redirecting to login', async () => {
    const order: string[] = []
    mocks.cancelQueries.mockImplementation(async () => {
      order.push('cancel-queries')
    })
    mocks.clearAuthTokens.mockImplementation(() => {
      order.push('clear-tokens')
    })
    mocks.clearCache.mockImplementation(() => {
      order.push('clear-cache')
    })
    mocks.navigate.mockImplementation(() => {
      order.push('navigate')
    })
    useLogout({ revokeSession: vi.fn() })

    await getMutationOptions().onSettled()

    expect(order).toEqual([
      'cancel-queries',
      'clear-tokens',
      'clear-cache',
      'navigate',
    ])
    expect(mocks.navigate).toHaveBeenCalledWith('/vi/login', { replace: true })
  })

  it('cleans up locally even when revocation or query cancellation fails', async () => {
    const revokeSession = vi.fn().mockRejectedValue(new Error('offline'))
    mocks.cancelQueries.mockRejectedValue(new Error('cancel failed'))
    useLogout({ revokeSession })

    await expect(getMutationOptions().mutationFn()).rejects.toThrow('offline')
    await expect(getMutationOptions().onSettled()).resolves.toBeUndefined()

    expect(mocks.clearAuthTokens).toHaveBeenCalledOnce()
    expect(mocks.clearCache).toHaveBeenCalledOnce()
    expect(mocks.navigate).toHaveBeenCalledWith('/vi/login', { replace: true })
  })
})
