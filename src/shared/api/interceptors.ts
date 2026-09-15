import axios, {
  AxiosHeaders,
  type AxiosError,
  type AxiosInstance,
} from 'axios'
import { clearAuthTokens, getAccessToken } from '@/shared/stores'
import type { ApiErrorResponse } from '@/shared/types'

export const AUTH_UNAUTHORIZED_EVENT = 'auth:unauthorized'

export interface ApiError {
  code?: string
  details?: unknown
  fieldErrors?: Record<string, string[]>
  message: string
  status?: number
}

const getResponseMessage = (data: unknown) => {
  if (typeof data === 'string' && data.trim()) return data

  if (data && typeof data === 'object') {
    if ('error' in data) {
      const message = (data as Partial<ApiErrorResponse>).error
      if (typeof message === 'string' && message.trim()) return message
    }

    if ('message' in data) {
      const message = data.message
      if (typeof message === 'string' && message.trim()) return message
    }
  }

  return undefined
}

const getErrorDetails = (data: unknown) => {
  if (!data || typeof data !== 'object') return undefined

  const envelopeData = 'data' in data ? data.data : undefined
  return envelopeData && typeof envelopeData === 'object'
    ? envelopeData
    : data
}

export const getApiError = (error: unknown): ApiError => {
  if (!axios.isAxiosError<ApiErrorResponse>(error)) {
    return {
      message: error instanceof Error ? error.message : 'Đã xảy ra lỗi không xác định',
    }
  }

  const data = error.response?.data
  const details = getErrorDetails(data)

  return {
    code:
      details && 'code' in details && typeof details.code === 'string'
        ? details.code
        : undefined,
    details: details && 'details' in details ? details.details : undefined,
    fieldErrors:
      details &&
      'errors' in details &&
      details.errors !== null &&
      typeof details.errors === 'object'
        ? (details.errors as Record<string, string[]>)
        : undefined,
    message:
      getResponseMessage(data) ??
      getResponseMessage(details) ??
      (error.code === 'ECONNABORTED'
        ? 'Yêu cầu đã hết thời gian chờ'
        : error.message || 'Không thể kết nối đến máy chủ'),
    status: error.response?.status,
  }
}

const handleUnauthorized = (error: AxiosError) => {
  const shouldHandle =
    error.response?.status === 401 &&
    !error.config?.skipAuthFailureHandling &&
    Boolean(getAccessToken())

  if (!shouldHandle) return

  clearAuthTokens()

  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(AUTH_UNAUTHORIZED_EVENT))
  }
}

export const attachInterceptors = (client: AxiosInstance) => {
  client.interceptors.request.use((config) => {
    const accessToken = getAccessToken()

    if (accessToken && !config.skipAuth) {
      config.headers = AxiosHeaders.from(config.headers)
      config.headers.set('Authorization', `Bearer ${accessToken}`)
    }

    return config
  })

  client.interceptors.response.use(
    (response) => response,
    (error: AxiosError) => {
      handleUnauthorized(error)
      return Promise.reject(error)
    },
  )

  return client
}
