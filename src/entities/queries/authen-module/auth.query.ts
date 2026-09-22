import { mutationOptions, queryOptions, type QueryClient } from '@tanstack/react-query'
import type {
  ChangePasswordRequest,
  ForgotPasswordRequest,
  LoginRequest,
  RefreshTokenRequest,
  RegisterRequest,
  ResetPasswordRequest,
} from '@/entities/dtos'
import { authApi } from '@/entities/apis/authen-module/auth.api'
import { authMutationKeys, authQueryKeys, courseQueryKeys, paymentQueryKeys, systemQueryKeys } from '@/shared/api'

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
