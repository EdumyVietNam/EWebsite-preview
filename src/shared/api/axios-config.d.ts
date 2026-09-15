import 'axios'

declare module 'axios' {
  export interface AxiosRequestConfig {
    /** Do not attach the access token to this request. */
    skipAuth?: boolean
    /** Do not clear auth state when this request receives a 401 response. */
    skipAuthFailureHandling?: boolean
  }

  export interface InternalAxiosRequestConfig {
    skipAuth?: boolean
    skipAuthFailureHandling?: boolean
  }
}
