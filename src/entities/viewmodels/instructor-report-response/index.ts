import type { ISODateString } from '@/shared/types/iso-date-string'

export interface InstructorReportEnrollmentByDateResponse {
  date: ISODateString
  count: number
  revenue: number
}

export interface InstructorReportTopCourseResponse {
  courseId: number
  title: string
  enrollments: number
  revenue: number
}

export interface InstructorReportTopExamResponse {
  examId: number
  title: string
  enrollments: number
  revenue: number
}

export interface InstructorRevenueSummaryResponse {
  totalRevenue: number
  totalOrders: number
  totalCourseEnrollments: number
  totalExamEnrollments: number
  topCourse: InstructorReportTopCourseResponse | null
  topExam: InstructorReportTopExamResponse | null
}

export interface InstructorCourseRevenueResponse {
  courseId: number
  title: string
  price: number
  totalEnrollments: number
  totalRevenue: number
  enrollmentsByDate: InstructorReportEnrollmentByDateResponse[]
}

export interface InstructorExamRevenueResponse {
  examId: number
  title: string
  price: number
  totalEnrollments: number
  totalRevenue: number
  enrollmentsByDate: InstructorReportEnrollmentByDateResponse[]
}

export interface InstructorRevenueByPeriodResponse {
  period: string
  totalRevenue: number
  courseRevenue: number
  examRevenue: number
  ordersCount: number
}
