import { queryOptions } from '@tanstack/react-query'
import { instructorReportApi } from '@/entities/apis/payment-module/instructor-report.api'
import type {
  InstructorRevenueByCourseRequest,
  InstructorRevenueByExamRequest,
  InstructorRevenueByPeriodRequest,
  InstructorRevenueSummaryRequest,
} from '@/entities/dtos/instructor-report-request'
import { paymentQueryKeys } from '@/shared/api/query-keys/payment-query-keys'

export const instructorReportQueryOptions = {
  getRevenueSummary: (params: InstructorRevenueSummaryRequest = {}) => {
    const request = { ...params }
    return queryOptions({
      queryKey: paymentQueryKeys.instructorRevenueSummary(request),
      queryFn: ({ signal }) =>
        instructorReportApi.getRevenueSummary(request, { signal }),
    })
  },
  getRevenueByCourse: (params: InstructorRevenueByCourseRequest = {}) => {
    const request = { ...params }
    return queryOptions({
      queryKey: paymentQueryKeys.instructorRevenueByCourse(request),
      queryFn: ({ signal }) =>
        instructorReportApi.getRevenueByCourse(request, { signal }),
    })
  },
  getRevenueByExam: (params: InstructorRevenueByExamRequest = {}) => {
    const request = { ...params }
    return queryOptions({
      queryKey: paymentQueryKeys.instructorRevenueByExam(request),
      queryFn: ({ signal }) =>
        instructorReportApi.getRevenueByExam(request, { signal }),
    })
  },
  getRevenueByPeriod: (params: InstructorRevenueByPeriodRequest) => {
    const request = { ...params }
    return queryOptions({
      queryKey: paymentQueryKeys.instructorRevenueByPeriod(request),
      queryFn: ({ signal }) =>
        instructorReportApi.getRevenueByPeriod(request, { signal }),
    })
  },
} as const
