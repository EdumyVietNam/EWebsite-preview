import type {
  AdminPlatformSummaryRequest,
  AdminRevenueByCourseRequest,
  AdminRevenueByExamRequest,
  AdminRevenueByInstructorRequest,
  AdminRevenueByPeriodRequest,
  AdminTopProductsRequest,
} from '@/entities/dtos/admin-report-request'
import type {
  InstructorRevenueByCourseRequest,
  InstructorRevenueByExamRequest,
  InstructorRevenueByPeriodRequest,
  InstructorRevenueSummaryRequest,
} from '@/entities/dtos/instructor-report-request'
import type { PaymentHistoryRequest } from '@/entities/dtos/payment-history-request'
import type { PaymentOrderManagementRequest } from '@/entities/dtos/payment-order-management-request'

const paymentRootKey = ['payment'] as const

export const paymentQueryKeys = {
  all: paymentRootKey,
  orders: () => [...paymentRootKey, 'orders'] as const,
  adminOrders: (params: Readonly<PaymentOrderManagementRequest>) =>
    [...paymentRootKey, 'orders', 'admin', params] as const,
  adminOrderDetail: (id: number) => [...paymentRootKey, 'orders', 'admin-detail', id] as const,
  instructorOrderDetail: (id: number) => [...paymentRootKey, 'orders', 'instructor-detail', id] as const,
  orderHistory: (params: Readonly<PaymentHistoryRequest>) =>
    [...paymentRootKey, 'orders', 'history', params] as const,
  order: (orderCode: string) =>
    [...paymentRootKey, 'orders', orderCode] as const,
  orderStatus: (orderCode: string) =>
    [...paymentRootKey, 'orders', orderCode, 'status'] as const,
  adminReports: () => [...paymentRootKey, 'admin-reports'] as const,
  adminPlatformSummary: (params: Readonly<AdminPlatformSummaryRequest>) =>
    [...paymentRootKey, 'admin-reports', 'platform-summary', params] as const,
  adminRevenueByInstructor: (
    params: Readonly<AdminRevenueByInstructorRequest>,
  ) =>
    [...paymentRootKey, 'admin-reports', 'revenue-by-instructor', params] as const,
  adminRevenueByCourse: (params: Readonly<AdminRevenueByCourseRequest>) =>
    [...paymentRootKey, 'admin-reports', 'revenue-by-course', params] as const,
  adminRevenueByExam: (params: Readonly<AdminRevenueByExamRequest>) =>
    [...paymentRootKey, 'admin-reports', 'revenue-by-exam', params] as const,
  adminRevenueByPeriod: (params: Readonly<AdminRevenueByPeriodRequest>) =>
    [...paymentRootKey, 'admin-reports', 'revenue-by-period', params] as const,
  adminTopProducts: (params: Readonly<AdminTopProductsRequest>) =>
    [...paymentRootKey, 'admin-reports', 'top-products', params] as const,
  instructorReports: () => [...paymentRootKey, 'instructor-reports'] as const,
  instructorRevenueSummary: (
    params: Readonly<InstructorRevenueSummaryRequest>,
  ) =>
    [...paymentRootKey, 'instructor-reports', 'revenue-summary', params] as const,
  instructorRevenueByCourse: (
    params: Readonly<InstructorRevenueByCourseRequest>,
  ) =>
    [...paymentRootKey, 'instructor-reports', 'revenue-by-course', params] as const,
  instructorRevenueByExam: (
    params: Readonly<InstructorRevenueByExamRequest>,
  ) =>
    [...paymentRootKey, 'instructor-reports', 'revenue-by-exam', params] as const,
  instructorRevenueByPeriod: (
    params: Readonly<InstructorRevenueByPeriodRequest>,
  ) =>
    [...paymentRootKey, 'instructor-reports', 'revenue-by-period', params] as const,
} as const
