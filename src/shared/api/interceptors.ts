import axios, {
  AxiosHeaders,
  type AxiosError,
  type AxiosInstance,
  type InternalAxiosRequestConfig,
} from "axios";
import type { RefreshTokenResponse } from "@/entities/dtos/refresh-token-response";
import { appConfig } from "@/shared/config";
import { getCurrentLanguage } from "@/shared/lib/i18n/config";
import { clearAuthTokens, getAccessToken, getRefreshToken, setAuthTokens } from "@/shared/stores/auth";
import type { ApiResponse } from "@/shared/types/api-response";

export const AUTH_UNAUTHORIZED_EVENT = "auth:unauthorized";

const refreshClient = axios.create({
  baseURL: appConfig.api.auth,
  timeout: appConfig.api.timeout,
  withCredentials: false,
  headers: {
    Accept: "application/json",
  },
});

const attachLanguageHeader = (config: InternalAxiosRequestConfig) => {
  config.headers = AxiosHeaders.from(config.headers);
  config.headers.set("Accept-Language", getCurrentLanguage());
  return config;
};

refreshClient.interceptors.request.use(attachLanguageHeader);

let refreshPromise: Promise<string> | null = null;

const refreshAccessToken = () => {
  if (refreshPromise) return refreshPromise;

  const refreshToken = getRefreshToken();
  if (!refreshToken) return Promise.reject(new Error("Missing refresh token"));

  refreshPromise = refreshClient
    .post<ApiResponse<RefreshTokenResponse>>("/api/v2/Auth/RefrestToken", {
      refreshToken,
    })
    .then(({ data: response }) => {
      if (
        !response.success ||
        !response.data?.accessToken ||
        getRefreshToken() !== refreshToken
      ) {
        throw new Error(response.error || "Unable to refresh access token");
      }

      setAuthTokens({
        accessToken: response.data.accessToken,
        refreshToken: response.data.refreshToken,
      });

      return response.data.accessToken;
    })
    .finally(() => {
      refreshPromise = null;
    });

  return refreshPromise;
};

const clearAuthSession = (config?: InternalAxiosRequestConfig) => {
  if (config?.skipAuthFailureHandling) return;
  if (!getAccessToken() && !getRefreshToken()) return;

  clearAuthTokens();

  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(AUTH_UNAUTHORIZED_EVENT));
  }
};

const getSentAccessToken = (config: InternalAxiosRequestConfig) => {
  const authorization = AxiosHeaders.from(config.headers).get("Authorization");
  if (typeof authorization !== "string") return undefined;
  return authorization.startsWith("Bearer ")
    ? authorization.slice(7)
    : undefined;
};

const retryRequest = (
  client: AxiosInstance,
  config: InternalAxiosRequestConfig,
  accessToken: string,
) => {
  config.hasRetried = true;
  config.headers = AxiosHeaders.from(config.headers);
  config.headers.set("Authorization", `Bearer ${accessToken}`);
  return client(config);
};

const handleUnauthorized = async (
  client: AxiosInstance,
  error: AxiosError,
  getNextAccessToken: () => Promise<string>,
) => {
  const config = error.config;
  const shouldHandle =
    error.response?.status === 401 &&
    config &&
    !config.skipTokenRefresh &&
    !config.hasRetried;

  if (!shouldHandle) {
    if (error.response?.status === 401) {
      clearAuthSession(config);
    }
    throw error;
  }

  const accessToken = getAccessToken();
  const refreshToken = getRefreshToken();
  if (!accessToken || !refreshToken) {
    clearAuthSession(config);
    throw error;
  }

  try {
    const sentAccessToken = getSentAccessToken(config);
    const nextAccessToken =
      sentAccessToken && sentAccessToken !== accessToken
        ? accessToken
        : await getNextAccessToken();

    return retryRequest(client, config, nextAccessToken);
  } catch {
    clearAuthSession(config);
    throw error;
  }
};

export const attachInterceptors = (
  client: AxiosInstance,
  getNextAccessToken = refreshAccessToken,
) => {
  client.interceptors.request.use((config) => {
    attachLanguageHeader(config);
    const accessToken = getAccessToken();

    if (accessToken) {
      config.headers = AxiosHeaders.from(config.headers);
      config.headers.set("Authorization", `Bearer ${accessToken}`);
    }

    return config;
  });

  client.interceptors.response.use(
    (response) => response,
    (error: AxiosError) => {
      if (error.response?.status === 401) {
        return handleUnauthorized(client, error, getNextAccessToken);
      }

      return Promise.reject(error);
    },
  );

  return client;
};
