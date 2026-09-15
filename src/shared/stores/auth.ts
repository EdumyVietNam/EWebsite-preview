import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import {
  decodeAccessToken,
  type AuthRole,
  type JwtClaims,
  type SessionStatus,
} from '@/shared/auth'

export interface AuthTokens {
  accessToken: string
  refreshToken?: string | null
}

interface AuthState {
  accessToken: string | null
  refreshToken: string | null
  claims: JwtClaims | null
  roles: AuthRole[]
  sessionStatus: SessionStatus
  hasHydrated: boolean
  setTokens: (tokens: AuthTokens) => void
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

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      accessToken: null,
      refreshToken: null,
      claims: null,
      roles: [],
      sessionStatus: 'hydrating',
      hasHydrated: false,
      setTokens: ({ accessToken, refreshToken = null }) => {
        const session = authenticatedState(accessToken)
        set(
          session
            ? { ...session, refreshToken }
            : {
                accessToken: null,
                refreshToken: null,
                claims: null,
                roles: [],
                sessionStatus: 'anonymous',
              },
        )
      },
      setAccessToken: (accessToken) => {
        const session = authenticatedState(accessToken)
        set(
          session ?? {
            accessToken: null,
            refreshToken: null,
            claims: null,
            roles: [],
            sessionStatus: 'anonymous',
          },
        )
      },
      setSessionStatus: (sessionStatus) => set({ sessionStatus }),
      setHasHydrated: (hasHydrated) => set({ hasHydrated }),
      clearTokens: () =>
        set({
          accessToken: null,
          refreshToken: null,
          claims: null,
          roles: [],
          sessionStatus: 'anonymous',
        }),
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
export const setAuthTokens = (tokens: AuthTokens) =>
  useAuthStore.getState().setTokens(tokens)
export const clearAuthTokens = () => useAuthStore.getState().clearTokens()
