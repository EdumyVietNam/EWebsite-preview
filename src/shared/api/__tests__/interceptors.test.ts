import axios, {
  AxiosError,
  AxiosHeaders,
  type AxiosAdapter,
  type AxiosResponse,
  type InternalAxiosRequestConfig,
} from 'axios'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { attachInterceptors } from '@/shared/api/interceptors'
import {
  clearAuthTokens,
  getAccessToken,
  getRefreshToken,
  setAuthTokens,
} from '@/shared/stores'

const response = (
  config: InternalAxiosRequestConfig,
  status: number,
  data: unknown,
): AxiosResponse => ({
  config,
  data,
  headers: new AxiosHeaders(),
  status,
  statusText: String(status),
})

const unauthorized = (config: InternalAxiosRequestConfig) =>
  Promise.reject(
    new AxiosError(
      'Unauthorized',
      'ERR_BAD_REQUEST',
      config,
      undefined,
      response(config, 401, null),
    ),
  )

describe('Axios auth interceptors', () => {
  afterEach(() => {
    clearAuthTokens()
    vi.restoreAllMocks()
  })

  it('attaches a token when available and omits the header otherwise', async () => {
    const requests: InternalAxiosRequestConfig[] = []
    const adapter: AxiosAdapter = async (config) => {
      requests.push(config)
      return response(config, 200, {})
    }
    const client = attachInterceptors(axios.create({ adapter }))

    await client.get('/public')
    setAuthTokens({ accessToken: 'access-1', refreshToken: 'refresh-1' })
    await client.get('/public')

    expect(AxiosHeaders.from(requests[0]?.headers).has('Authorization')).toBe(false)
    expect(AxiosHeaders.from(requests[1]?.headers).get('Authorization')).toBe(
      'Bearer access-1',
    )
  })

  it('does not refresh or clear the session for an auth lifecycle 401', async () => {
    setAuthTokens({ accessToken: 'access-1', refreshToken: 'refresh-1' })
    const refresh = vi.fn<() => Promise<string>>().mockResolvedValue('access-2')
    const adapter = vi.fn<AxiosAdapter>(unauthorized)
    const client = attachInterceptors(axios.create({ adapter }), refresh)

    await expect(
      client.post('/login', undefined, {
        skipTokenRefresh: true,
        skipAuthFailureHandling: true,
      }),
    ).rejects.toBeInstanceOf(AxiosError)

    expect(adapter).toHaveBeenCalledOnce()
    expect(refresh).not.toHaveBeenCalled()
    expect(getAccessToken()).toBe('access-1')
    expect(getRefreshToken()).toBe('refresh-1')
  })

  it('refreshes and retries a protected request exactly once', async () => {
    setAuthTokens({ accessToken: 'access-1', refreshToken: 'refresh-1' })
    const requests: InternalAxiosRequestConfig[] = []
    const adapter: AxiosAdapter = async (config) => {
      requests.push(config)
      if (requests.length === 1) return unauthorized(config)
      return response(config, 200, { ok: true })
    }
    const refresh = vi.fn(async () => {
      setAuthTokens({ accessToken: 'access-2', refreshToken: 'refresh-2' })
      return 'access-2'
    })
    const client = attachInterceptors(axios.create({ adapter }), refresh)

    await expect(client.get('/protected')).resolves.toMatchObject({ status: 200 })

    expect(refresh).toHaveBeenCalledOnce()
    expect(requests).toHaveLength(2)
    expect(AxiosHeaders.from(requests[1]?.headers).get('Authorization')).toBe(
      'Bearer access-2',
    )
    expect(requests[1]?.hasRetried).toBe(true)
  })

  it('clears the session when the retried request is still unauthorized', async () => {
    setAuthTokens({ accessToken: 'access-1', refreshToken: 'refresh-1' })
    const adapter = vi.fn<AxiosAdapter>(unauthorized)
    const refresh = vi.fn(async () => {
      setAuthTokens({ accessToken: 'access-2', refreshToken: 'refresh-2' })
      return 'access-2'
    })
    const client = attachInterceptors(axios.create({ adapter }), refresh)

    await expect(client.get('/protected')).rejects.toBeInstanceOf(AxiosError)

    expect(adapter).toHaveBeenCalledTimes(2)
    expect(refresh).toHaveBeenCalledOnce()
    expect(getAccessToken()).toBeNull()
    expect(getRefreshToken()).toBeNull()
  })
})
