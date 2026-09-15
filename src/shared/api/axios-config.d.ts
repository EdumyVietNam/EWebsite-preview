import "axios";

declare module "axios" {
  export interface AxiosRequestConfig {
    /** Do not clear auth state when this request receives a 401 response. */
    skipAuthFailureHandling?: boolean;
    /** Do not attempt to refresh the access token for this request. */
    skipTokenRefresh?: boolean;
    /** Internal guard that prevents an infinite retry loop after refresh. */
    hasRetried?: boolean;
  }

  export interface InternalAxiosRequestConfig {
    skipAuthFailureHandling?: boolean;
    skipTokenRefresh?: boolean;
    hasRetried?: boolean;
  }
}
