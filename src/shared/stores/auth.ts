import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import { decodeAccessToken } from '@/shared/auth/jwt'
import { type AuthRole, type CurrentUser, type JwtClaims, type SessionStatus } from '@/shared/auth/types'

export interface AuthTokens {
  accessToken: string
  refreshToken?: string | null
}

interface AuthState {
  accessToken: string | null
  refreshToken: string | null
  claims: JwtClaims | null
  roles: AuthRole[]
  currentUser: CurrentUser | null
  sessionStatus: SessionStatus
  hasHydrated: boolean
  setTokens: (tokens: AuthTokens) => void
  stageTokens: (
    tokens: AuthTokens,
    status?: Extract<SessionStatus, 'authenticating' | 'refreshing'>,
  ) => void
  completeAuthentication: (currentUser: CurrentUser) => void
  setAccessToken: (accessToken: string) => void
  setSessionStatus: (sessionStatus: SessionStatus) => void
  setHasHydrated: (hasHydrated: boolean) => void
  clearTokens: () => void
}

const authenticatedState = (accessToken: string) => {
  const claims = decodeAccessToken(accessToken)
  if (!claims) return null

  return {
    accessToken,
    claims,
    roles: claims.roles,
    sessionStatus: 'authenticated' as const,
  }
}

const anonymousState = {
  accessToken: null,
  refreshToken: null,
  claims: null,
  roles: [] as AuthRole[],
  currentUser: null,
  sessionStatus: 'anonymous' as const,
}

const keepPendingStatus = (sessionStatus: SessionStatus) =>
  sessionStatus === 'authenticating' || sessionStatus === 'refreshing'
    ? sessionStatus
    : 'authenticated'

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      accessToken: null,
      refreshToken: null,
      claims: null,
      roles: [],
      currentUser: null,
      sessionStatus: 'hydrating',
      hasHydrated: false,
      setTokens: ({ accessToken, refreshToken = null }) => {
        const session = authenticatedState(accessToken)
        set((state) =>
          session
            ? {
                ...session,
                refreshToken,
                currentUser: state.currentUser,
                sessionStatus: keepPendingStatus(state.sessionStatus),
              }
            : anonymousState,
        )
      },
      stageTokens: (
        { accessToken, refreshToken = null },
        status = 'authenticating',
      ) => {
        const session = authenticatedState(accessToken)
        set(
          session
            ? {
                ...session,
                refreshToken,
                currentUser: null,
                sessionStatus: status,
              }
            : anonymousState,
        )
      },
      completeAuthentication: (currentUser) => {
        set((state) =>
          state.accessToken && state.claims
            ? { currentUser, sessionStatus: 'authenticated' }
            : state,
        )
      },
      setAccessToken: (accessToken) => {
        const session = authenticatedState(accessToken)
        set((state) =>
          session
            ? {
                ...session,
                currentUser: state.currentUser,
                sessionStatus: keepPendingStatus(state.sessionStatus),
              }
            : anonymousState,
        )
      },
      setSessionStatus: (sessionStatus) => set({ sessionStatus }),
      setHasHydrated: (hasHydrated) => set({ hasHydrated }),
      clearTokens: () => set(anonymousState),
    }),
    {
      name: 'edumy-auth',
      storage: createJSONStorage(() => localStorage),
      partialize: ({ accessToken, refreshToken }) => ({
        accessToken,
        refreshToken,
      }),
      onRehydrateStorage: () => (state) => state?.setHasHydrated(true),
    },
  ),
)

export const getAccessToken = () => useAuthStore.getState().accessToken
export const getRefreshToken = () => useAuthStore.getState().refreshToken
export const getAuthRoles = () => useAuthStore.getState().roles
export const getCurrentUser = () => useAuthStore.getState().currentUser
export const setAuthTokens = (tokens: AuthTokens) =>
  useAuthStore.getState().setTokens(tokens)
export const clearAuthTokens = () => useAuthStore.getState().clearTokens()
