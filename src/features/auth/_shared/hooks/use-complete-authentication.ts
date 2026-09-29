import { useQueryClient } from '@tanstack/react-query'
import { profileQueryOptions } from '@/entities/queries/system-module/profile.query'
import { authQueryKeys } from '@/shared/api/query-keys/auth-query-keys'
import { courseQueryKeys } from '@/shared/api/query-keys/course-query-keys'
import { paymentQueryKeys } from '@/shared/api/query-keys/payment-query-keys'
import { systemQueryKeys } from '@/shared/api/query-keys/system-query-keys'
import { clearAuthTokens, getAccessToken, useAuthStore, type AuthTokens } from '@/shared/stores/auth'

export const useCompleteAuthentication = () => {
  const queryClient = useQueryClient()
  const stageTokens = useAuthStore((state) => state.stageTokens)
  const completeAuthentication = useAuthStore(
    (state) => state.completeAuthentication,
  )

  return async (tokens: AuthTokens, invalidTokenMessage: string) => {
    const previousUserId = useAuthStore.getState().currentUser?.id ?? null
    stageTokens(tokens)

    if (!getAccessToken()) {
      clearAuthTokens()
      throw new Error(invalidTokenMessage)
    }

    queryClient.removeQueries({ queryKey: authQueryKeys.currentUser() })

    try {
      const currentUser = await queryClient.fetchQuery(
        profileQueryOptions.getCurrent(),
      )
      // Drop per-user domain cache when the account changes on a shared
      // machine. Logout already clears, but a direct re-login (expired token,
      // second tab) would otherwise reuse own-list/attempt/cart keys that do
      // not embed userId.
      if (previousUserId !== null && previousUserId !== currentUser.id) {
        await Promise.all([
          queryClient.removeQueries({ queryKey: courseQueryKeys.all }),
          queryClient.removeQueries({ queryKey: paymentQueryKeys.all }),
          queryClient.removeQueries({ queryKey: systemQueryKeys.all }),
        ])
      }
      completeAuthentication(currentUser)
      return currentUser
    } catch (error) {
      clearAuthTokens()
      queryClient.removeQueries({ queryKey: authQueryKeys.currentUser() })
      throw error
    }
  }
}
