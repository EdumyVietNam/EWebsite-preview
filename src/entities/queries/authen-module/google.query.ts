import { queryOptions } from '@tanstack/react-query'
import { googleApi } from '@/entities/apis/authen-module/google.api'
import { authQueryKeys } from '@/shared/api'

export const googleQueryOptions = {
  getAuthUrl: (redirectUri: string) =>
    queryOptions({
      queryKey: authQueryKeys.googleAuthUrl(redirectUri),
      queryFn: ({ signal }) => googleApi.getAuthUrl(redirectUri, { signal }),
      enabled: redirectUri.length > 0,
    }),
} as const
