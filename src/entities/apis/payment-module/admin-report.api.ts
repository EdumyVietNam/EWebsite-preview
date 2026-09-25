import type {
  AdminPlatformSummaryRequest,
  AdminRevenueByCourseRequest,
  AdminRevenueByExamRequest,
  AdminRevenueByInstructorRequest,
  AdminRevenueByPeriodRequest,
  AdminTopProductsRequest,
} from '@/entities/dtos/admin-report-request'
import type {
  AdminPlatformSummaryResponse,
  AdminRevenueByCourseResponse,
  AdminRevenueByExamResponse,
  AdminRevenueByInstructorResponse,
  AdminRevenueByPeriodResponse,
  AdminTopProductResponse,
} from '@/entities/viewmodels/admin-report-response'
import { paymentApiClient } from '@/shared/api/axios'
import type { ApiCallOptions } from '@/shared/api/options'
import { createApiRequester } from '@/shared/api/request'

const request = createApiRequester(paymentApiClient)
const path = '/api/v2/AdminReport'

export const adminReportApi = {
  getPlatformSummary: (
    params: AdminPlatformSummaryRequest = {},
    options?: ApiCallOptions,
  ) =>
    request<AdminPlatformSummaryResponse>({
      method: 'GET',
      url: `${path}/platform-summary`,
      params,
      signal: options?.signal,
    }),
  getRevenueByInstructor: (
    params: AdminRevenueByInstructorRequest = {},
    options?: ApiCallOptions,
  ) =>
    request<AdminRevenueByInstructorResponse[]>({
      method: 'GET',
      url: `${path}/revenue-by-instructor`,
      params,
      signal: options?.signal,
    }),
  getRevenueByCourse: (
    params: AdminRevenueByCourseRequest = {},
    options?: ApiCallOptions,
  ) =>
    request<AdminRevenueByCourseResponse[]>({
      method: 'GET',
      url: `${path}/revenue-by-course`,
      params,
      signal: options?.signal,
    }),
  getRevenueByExam: (
    params: AdminRevenueByExamRequest = {},
    options?: ApiCallOptions,
  ) =>
    request<AdminRevenueByExamResponse[]>({
      method: 'GET',
      url: `${path}/revenue-by-exam`,
      params,
      signal: options?.signal,
    }),
  getRevenueByPeriod: (
    params: AdminRevenueByPeriodRequest,
    options?: ApiCallOptions,
  ) =>
    request<AdminRevenueByPeriodResponse[]>({
      method: 'GET',
      url: `${path}/revenue-by-period`,
      params,
      signal: options?.signal,
    }),
  getTopProducts: (
    params: AdminTopProductsRequest = {},
    options?: ApiCallOptions,
  ) =>
    request<AdminTopProductResponse[]>({
      method: 'GET',
      url: `${path}/top-products`,
      params,
      signal: options?.signal,
    }),
} as const
