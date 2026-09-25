import { queryOptions } from '@tanstack/react-query'
import { adminReportApi } from '@/entities/apis/payment-module/admin-report.api'
import type {
  AdminPlatformSummaryRequest,
  AdminRevenueByCourseRequest,
  AdminRevenueByExamRequest,
  AdminRevenueByInstructorRequest,
  AdminRevenueByPeriodRequest,
  AdminTopProductsRequest,
} from '@/entities/dtos/admin-report-request'
import { paymentQueryKeys } from '@/shared/api/query-keys/payment-query-keys'

export const adminReportQueryOptions = {
  getPlatformSummary: (params: AdminPlatformSummaryRequest = {}) => {
    const request = { ...params }
    return queryOptions({
      queryKey: paymentQueryKeys.adminPlatformSummary(request),
      queryFn: ({ signal }) =>
        adminReportApi.getPlatformSummary(request, { signal }),
    })
  },
  getRevenueByInstructor: (params: AdminRevenueByInstructorRequest = {}) => {
    const request = { ...params }
    return queryOptions({
      queryKey: paymentQueryKeys.adminRevenueByInstructor(request),
      queryFn: ({ signal }) =>
        adminReportApi.getRevenueByInstructor(request, { signal }),
    })
  },
  getRevenueByCourse: (params: AdminRevenueByCourseRequest = {}) => {
    const request = { ...params }
    return queryOptions({
      queryKey: paymentQueryKeys.adminRevenueByCourse(request),
      queryFn: ({ signal }) =>
        adminReportApi.getRevenueByCourse(request, { signal }),
    })
  },
  getRevenueByExam: (params: AdminRevenueByExamRequest = {}) => {
    const request = { ...params }
    return queryOptions({
      queryKey: paymentQueryKeys.adminRevenueByExam(request),
      queryFn: ({ signal }) =>
        adminReportApi.getRevenueByExam(request, { signal }),
    })
  },
  getRevenueByPeriod: (params: AdminRevenueByPeriodRequest) => {
    const request = { ...params }
    return queryOptions({
      queryKey: paymentQueryKeys.adminRevenueByPeriod(request),
      queryFn: ({ signal }) =>
        adminReportApi.getRevenueByPeriod(request, { signal }),
    })
  },
  getTopProducts: (params: AdminTopProductsRequest = {}) => {
    const request = { ...params }
    return queryOptions({
      queryKey: paymentQueryKeys.adminTopProducts(request),
      queryFn: ({ signal }) =>
        adminReportApi.getTopProducts(request, { signal }),
    })
  },
} as const
