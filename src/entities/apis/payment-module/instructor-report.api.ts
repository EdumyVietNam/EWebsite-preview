import type {
  InstructorRevenueByCourseRequest,
  InstructorRevenueByExamRequest,
  InstructorRevenueByPeriodRequest,
  InstructorRevenueSummaryRequest,
} from '@/entities/dtos/instructor-report-request'
import type {
  InstructorCourseRevenueResponse,
  InstructorExamRevenueResponse,
  InstructorRevenueByPeriodResponse,
  InstructorRevenueSummaryResponse,
} from '@/entities/viewmodels/instructor-report-response'
import { paymentApiClient } from '@/shared/api/axios'
import type { ApiCallOptions } from '@/shared/api/options'
import { createApiRequester } from '@/shared/api/request'

const request = createApiRequester(paymentApiClient)
const path = '/api/v2/InstructorReport'

export const instructorReportApi = {
  getRevenueSummary: (
    params: InstructorRevenueSummaryRequest = {},
    options?: ApiCallOptions,
  ) =>
    request<InstructorRevenueSummaryResponse>({
      method: 'GET',
      url: `${path}/revenue-summary`,
      params,
      signal: options?.signal,
    }),
  getRevenueByCourse: (
    params: InstructorRevenueByCourseRequest = {},
    options?: ApiCallOptions,
  ) =>
    request<InstructorCourseRevenueResponse[]>({
      method: 'GET',
      url: `${path}/revenue-by-course`,
      params,
      signal: options?.signal,
    }),
  getRevenueByExam: (
    params: InstructorRevenueByExamRequest = {},
    options?: ApiCallOptions,
  ) =>
    request<InstructorExamRevenueResponse[]>({
      method: 'GET',
      url: `${path}/revenue-by-exam`,
      params,
      signal: options?.signal,
    }),
  getRevenueByPeriod: (
    params: InstructorRevenueByPeriodRequest,
    options?: ApiCallOptions,
  ) =>
    request<InstructorRevenueByPeriodResponse[]>({
      method: 'GET',
      url: `${path}/revenue-by-period`,
      params,
      signal: options?.signal,
    }),
} as const
