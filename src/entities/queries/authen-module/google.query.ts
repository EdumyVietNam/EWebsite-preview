import { mutationOptions } from '@tanstack/react-query'
import type { GoogleLoginRequest } from '@/entities/dtos/google-login-request'
import { googleApi } from '@/entities/apis/authen-module/google.api'
import { authMutationKeys } from '@/shared/api/query-keys/auth-mutation-keys'

export const googleMutationOptions = {
  getAuthUrl: () =>
    mutationOptions({
      mutationKey: authMutationKeys.googleAuthUrl(),
      mutationFn: (redirectUri: string) => googleApi.getAuthUrl(redirectUri),
      meta: { showErrorToast: true },
    }),
  login: () =>
    mutationOptions({
      mutationKey: authMutationKeys.googleLogin(),
      mutationFn: (payload: GoogleLoginRequest) => googleApi.login(payload),
      meta: { showErrorToast: true },
    }),
} as const
