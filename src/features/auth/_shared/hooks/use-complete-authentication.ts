import { useQueryClient } from '@tanstack/react-query'
import { profileQueryOptions } from '@/entities'
import { authQueryKeys } from '@/shared/api'
import {
  clearAuthTokens,
  getAccessToken,
  useAuthStore,
  type AuthTokens,
} from '@/shared/stores'

export const useCompleteAuthentication = () => {
  const queryClient = useQueryClient()
  const stageTokens = useAuthStore((state) => state.stageTokens)
  const completeAuthentication = useAuthStore(
    (state) => state.completeAuthentication,
  )

  return async (tokens: AuthTokens, invalidTokenMessage: string) => {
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
      completeAuthentication(currentUser)
      return currentUser
    } catch (error) {
      clearAuthTokens()
      queryClient.removeQueries({ queryKey: authQueryKeys.currentUser() })
      throw error
    }
  }
}
