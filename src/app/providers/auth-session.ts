import type { RefreshTokenResponse } from '@/entities/dtos'
import { authApi } from '@/entities/apis/authen-module/auth.api'
import { decodeAccessToken, isAccessTokenFresh } from '@/shared/auth'
import { useAuthStore } from '@/shared/stores'

type RefreshSession = (refreshToken: string) => Promise<RefreshTokenResponse>

const refreshSession: RefreshSession = (refreshToken) =>
  authApi.refreshToken({ refreshToken })

export const initializeAuthSession = async (
  refresh: RefreshSession = refreshSession,
) => {
  const state = useAuthStore.getState()
  const claims = state.accessToken
    ? decodeAccessToken(state.accessToken)
    : null

  if (state.accessToken && claims && isAccessTokenFresh(claims)) {
    state.setTokens({
      accessToken: state.accessToken,
      refreshToken: state.refreshToken,
    })
    return
  }

  if (!state.refreshToken) {
    state.clearTokens()
    return
  }

  state.setSessionStatus('refreshing')

  try {
    const response = await refresh(state.refreshToken)
    if (!response.accessToken) throw new Error('Refresh response has no token')

    useAuthStore.getState().setTokens({
      accessToken: response.accessToken,
      refreshToken: response.refreshToken,
    })
  } catch {
    useAuthStore.getState().clearTokens()
  }
}

let initializationPromise: Promise<void> | null = null

export const ensureAuthSession = (refresh?: RefreshSession) => {
  if (!initializationPromise) {
    initializationPromise = initializeAuthSession(refresh).finally(() => {
      initializationPromise = null
    })
  }

  return initializationPromise
}
