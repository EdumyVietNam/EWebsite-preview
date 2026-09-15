import {
  authApiClient,
  createApiRequester,
  type ApiCallOptions,
} from "@/shared/api";

const googleRequest = createApiRequester(authApiClient);

export const googleApi = {
  getAuthUrl: (redirectUri: string, options?: ApiCallOptions) =>
    googleRequest<string>({
      method: "GET",
      url: "/api/v2/Google/GetGoogleAuthUrl",
      params: { redirectUri },
      signal: options?.signal,
      skipTokenRefresh: true,
      skipAuthFailureHandling: true,
    }),
} as const;
