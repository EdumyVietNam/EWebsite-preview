import { useMutation, useQueryClient } from '@tanstack/react-query'
import { authMutationKeys } from '@/shared/api/query-keys/auth-mutation-keys'
import { clearAuthTokens, useAuthStore } from '@/shared/stores/auth'
import { useLocaleRouter } from './use-locale-router'

export type RevokeSession = (userId: string) => Promise<unknown>

interface UseLogoutOptions {
  revokeSession: RevokeSession
}

interface UseLogoutReturn {
  logout: () => void
  isLoggingOut: boolean
}

export const useLogout = ({
  revokeSession,
}: UseLogoutOptions): UseLogoutReturn => {
  const queryClient = useQueryClient()
  const { navigate, buildPath } = useLocaleRouter()
  const logoutMutation = useMutation({
    mutationKey: authMutationKeys.logout(),
    mutationFn: async () => {
      const { accessToken, claims } = useAuthStore.getState()

      if (!accessToken || !claims?.userId) return

      await revokeSession(claims.userId)
    },
    onSettled: async () => {
      try {
        await queryClient.cancelQueries()
      } catch {
        // Local logout must continue even if an in-flight query cannot cancel.
      }

      clearAuthTokens()
      queryClient.clear()
      navigate(buildPath('/login'), { replace: true })
    },
  })

  return {
    logout: () => logoutMutation.mutate(),
    isLoggingOut: logoutMutation.isPending,
  }
}

/*
const { logout, isLoggingOut } = useLogout({
    revokeSession: authApi.logout,
  })

  <Button onClick={logout} loading={isLoggingOut}>
    Đăng xuất
  </Button>
*/