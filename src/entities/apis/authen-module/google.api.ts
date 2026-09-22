import { authApiClient } from "@/shared/api/axios";
import { createApiRequester } from "@/shared/api/request";
import { type ApiCallOptions } from "@/shared/api/options";
import type { GoogleLoginRequest } from "@/entities/dtos/google-login-request";
import type { GoogleLoginResponse } from "@/entities/dtos/google-login-response";

const googleRequest = createApiRequester(authApiClient);
const googlePath = "/api/v2/Google";

export const googleApi = {
  getAuthUrl: (redirectUri: string, options?: ApiCallOptions) =>
    googleRequest<string>({
      method: "GET",
      url: `${googlePath}/GetGoogleAuthUrl`,
      params: { redirectUri },
      signal: options?.signal,
      skipTokenRefresh: true,
      skipAuthFailureHandling: true,
    }),
  login: (payload: GoogleLoginRequest, options?: ApiCallOptions) =>
    googleRequest<GoogleLoginResponse>({
      method: "POST",
      url: `${googlePath}/web/Login`,
      data: payload,
      signal: options?.signal,
      skipTokenRefresh: true,
      skipAuthFailureHandling: true,
    }),
} as const;
