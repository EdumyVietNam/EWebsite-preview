import 'axios'

declare module 'axios' {
  export interface AxiosRequestConfig {
    /** Do not attach the access token to this request. */
    skipAuth?: boolean
    /** Do not clear auth state when this request receives a 401 response. */
    skipAuthFailureHandling?: boolean
    /** Do not attempt to refresh the access token for this request. */
    skipTokenRefresh?: boolean
    /** Internal guard that prevents an infinite retry loop after refresh. */
    hasRetried?: boolean
  }

  export interface InternalAxiosRequestConfig {
    skipAuth?: boolean
    skipAuthFailureHandling?: boolean
    skipTokenRefresh?: boolean
    hasRetried?: boolean
  }
}
