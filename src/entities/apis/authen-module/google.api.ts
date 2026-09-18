import {
  authApiClient,
  createApiRequester,
  type ApiCallOptions,
} from "@/shared/api";
import type {
  GoogleLoginRequest,
  GoogleLoginResponse,
} from "@/entities/dtos";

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
