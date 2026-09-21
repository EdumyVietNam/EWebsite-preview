import type {
  AuthResponse,
  ChangePasswordRequest,
  ForgotPasswordRequest,
  LoginRequest,
  RefreshTokenRequest,
  RefreshTokenResponse,
  RegisterRequest,
  ResetPasswordRequest,
} from "@/entities/dtos";
import type { UserResponse } from "@/entities/viewmodels";
import {
  authApiClient,
  buildEndpoint,
  createApiRequester,
  type ApiCallOptions,
} from "@/shared/api";

const authRequest = createApiRequester(authApiClient);
const authPath = "/api/v2/Auth";

export const authApi = {
  register: (payload: RegisterRequest, options?: ApiCallOptions) =>
    authRequest<AuthResponse>({
      method: "POST",
      url: `${authPath}/Register`,
      data: payload,
      signal: options?.signal,
      skipTokenRefresh: true,
      skipAuthFailureHandling: true,
    }),
  /** Admin-only; creates an inactive account without sending an activation email. */
  createAccount: (payload: RegisterRequest, options?: ApiCallOptions) =>
    authRequest<AuthResponse>({
      method: "POST",
      url: `${authPath}/CreateAccount`,
      data: payload,
      signal: options?.signal,
    }),
  login: (payload: LoginRequest, options?: ApiCallOptions) =>
    authRequest<AuthResponse>({
      method: "POST",
      url: `${authPath}/Login`,
      data: payload,
      signal: options?.signal,
      skipTokenRefresh: true,
      skipAuthFailureHandling: true,
    }),
  getProfile: (userId: string, options?: ApiCallOptions) =>
    authRequest<UserResponse>({
      method: "GET",
      url: `${authPath}/GetProfile`,
      params: { userId },
      signal: options?.signal,
    }),
  forgotPassword: (payload: ForgotPasswordRequest, options?: ApiCallOptions) =>
    authRequest<void>({
      method: "POST",
      url: `${authPath}/ForgotPassword`,
      data: payload,
      signal: options?.signal,
      skipTokenRefresh: true,
      skipAuthFailureHandling: true,
    }),
  resetPassword: (payload: ResetPasswordRequest, options?: ApiCallOptions) =>
    authRequest<void>({
      method: "POST",
      url: `${authPath}/ResetPassword`,
      data: payload,
      signal: options?.signal,
      skipTokenRefresh: true,
      skipAuthFailureHandling: true,
    }),
  activate: (token: string, options?: ApiCallOptions) =>
    authRequest<void>({
      method: "POST",
      url: `${authPath}/Active`,
      params: { token },
      signal: options?.signal,
      skipTokenRefresh: true,
      skipAuthFailureHandling: true,
    }),
  refreshToken: (payload: RefreshTokenRequest, options?: ApiCallOptions) =>
    authRequest<RefreshTokenResponse>({
      method: "POST",
      url: `${authPath}/RefrestToken`,
      data: payload,
      signal: options?.signal,
      skipTokenRefresh: true,
      skipAuthFailureHandling: true,
    }),
  logout: (userId: string, options?: ApiCallOptions) =>
    authRequest<void>({
      method: "POST",
      url: buildEndpoint(`${authPath}/Logout/:userId`, { userId }),
      signal: options?.signal,
      skipTokenRefresh: true,
      skipAuthFailureHandling: true,
    }),
  changePassword: (payload: ChangePasswordRequest, options?: ApiCallOptions) =>
    authRequest<void>({
      method: "POST",
      url: `${authPath}/ChangePassword`,
      data: payload,
      signal: options?.signal,
    }),
} as const;
