import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'

export interface AuthTokens {
  accessToken: string
  refreshToken?: string | null
}

interface AuthState {
  accessToken: string | null
  refreshToken: string | null
  setTokens: (tokens: AuthTokens) => void
  setAccessToken: (accessToken: string) => void
  clearTokens: () => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      accessToken: null,
      refreshToken: null,
      setTokens: ({ accessToken, refreshToken = null }) =>
        set({ accessToken, refreshToken }),
      setAccessToken: (accessToken) => set({ accessToken }),
      clearTokens: () => set({ accessToken: null, refreshToken: null }),
    }),
    {
      name: 'edumy-auth',
      storage: createJSONStorage(() => localStorage),
      partialize: ({ accessToken, refreshToken }) => ({
        accessToken,
        refreshToken,
      }),
    },
  ),
)

export const getAccessToken = () => useAuthStore.getState().accessToken
export const getRefreshToken = () => useAuthStore.getState().refreshToken
export const setAuthTokens = (tokens: AuthTokens) =>
  useAuthStore.getState().setTokens(tokens)
export const clearAuthTokens = () => useAuthStore.getState().clearTokens()
