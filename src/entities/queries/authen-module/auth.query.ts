import { mutationOptions, queryOptions, type QueryClient } from '@tanstack/react-query'
import type { ChangePasswordRequest } from '@/entities/dtos/change-password-request'
import type { ForgotPasswordRequest } from '@/entities/dtos/forgot-password-request'
import type { LoginRequest } from '@/entities/dtos/login-request'
import type { RefreshTokenRequest } from '@/entities/dtos/refresh-token-request'
import type { RegisterRequest } from '@/entities/dtos/register-request'
import type { ResetPasswordRequest } from '@/entities/dtos/reset-password-request'
import { authApi } from '@/entities/apis/authen-module/auth.api'
import { authMutationKeys } from '@/shared/api/query-keys/auth-mutation-keys'
import { authQueryKeys } from '@/shared/api/query-keys/auth-query-keys'
import { courseQueryKeys } from '@/shared/api/query-keys/course-query-keys'
import { paymentQueryKeys } from '@/shared/api/query-keys/payment-query-keys'
import { systemQueryKeys } from '@/shared/api/query-keys/system-query-keys'

export const authQueryOptions = {
  getProfile: (userId: string) =>
    queryOptions({
      queryKey: authQueryKeys.profile(userId),
      queryFn: ({ signal }) => authApi.getProfile(userId, { signal }),
      enabled: userId.length > 0,
    }),
} as const

export const authMutationOptions = {
  register: () =>
    mutationOptions({
      mutationKey: authMutationKeys.register(),
      mutationFn: (payload: RegisterRequest) => authApi.register(payload),
      meta: { showErrorToast: true },
    }),
  createAccount: (queryClient: QueryClient) =>
    mutationOptions({
      mutationKey: authMutationKeys.createAccount(),
      mutationFn: (payload: RegisterRequest) => authApi.createAccount(payload),
      onSuccess: () => queryClient.invalidateQueries({ queryKey: authQueryKeys.users() }),
    }),
  login: () =>
    mutationOptions({
      mutationKey: authMutationKeys.login(),
      mutationFn: (payload: LoginRequest) => authApi.login(payload),
      meta: { showErrorToast: true },
    }),
  forgotPassword: () =>
    mutationOptions({
      mutationKey: authMutationKeys.forgotPassword(),
      mutationFn: (payload: ForgotPasswordRequest) => authApi.forgotPassword(payload),
      meta: { showErrorToast: true },
    }),
  resetPassword: () =>
    mutationOptions({
      mutationKey: authMutationKeys.resetPassword(),
      mutationFn: (payload: ResetPasswordRequest) => authApi.resetPassword(payload),
    }),
  activate: () =>
    mutationOptions({
      mutationKey: authMutationKeys.activate(),
      mutationFn: (token: string) => authApi.activate(token),
    }),
  refreshToken: () =>
    mutationOptions({
      mutationKey: authMutationKeys.refreshToken(),
      mutationFn: (payload: RefreshTokenRequest) => authApi.refreshToken(payload),
    }),
  logout: (queryClient: QueryClient) =>
    mutationOptions({
      mutationKey: authMutationKeys.logout(),
      mutationFn: (userId: string) => authApi.logout(userId),
      onSuccess: async () => {
        await Promise.all([
          queryClient.removeQueries({ queryKey: authQueryKeys.all }),
          queryClient.removeQueries({ queryKey: courseQueryKeys.all }),
          queryClient.removeQueries({ queryKey: paymentQueryKeys.all }),
          queryClient.removeQueries({ queryKey: systemQueryKeys.all }),
        ])
      },
    }),
  changePassword: () =>
    mutationOptions({
      mutationKey: authMutationKeys.changePassword(),
      mutationFn: (payload: ChangePasswordRequest) => authApi.changePassword(payload),
    }),
} as const
