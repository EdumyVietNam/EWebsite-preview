export interface AdminReportEnrollmentByDateResponse {
  date: string
  count: number
  revenue: number
}

export interface AdminReportInstructorBreakdownResponse {
  instructorId: string
  instructorName: string
  revenue: number
}

export interface AdminPlatformSummaryResponse {
  totalRevenue: number
  totalOrders: number
  totalCourseEnrollments: number
  totalExamEnrollments: number
  totalInstructors: number
  totalStudents: number
  revenueThisMonth: number
  revenueLastMonth: number
  growthPercent: number | null
}

export interface AdminReportTopCourseResponse {
  courseId: number
  title: string
  enrollments: number
  revenue: number
}

export interface AdminRevenueByInstructorResponse {
  instructorId: string
  instructorName: string
  email: string
  totalCourses: number
  totalExams: number
  totalEnrollments: number
  totalRevenue: number
  courseRevenue: number
  examRevenue: number
  topCourse: AdminReportTopCourseResponse | null
}

export interface AdminRevenueByCourseResponse {
  courseId: number
  title: string
  instructorName: string
  price: number
  totalEnrollments: number
  totalRevenue: number
  avgRevenuePerEnrollment: number
  enrollmentsByDate: AdminReportEnrollmentByDateResponse[]
}

export interface AdminRevenueByExamResponse {
  examId: number
  title: string
  instructorName: string
  price: number
  totalEnrollments: number
  totalRevenue: number
  enrollmentsByDate: AdminReportEnrollmentByDateResponse[]
}

export interface AdminRevenueByPeriodResponse {
  period: string
  totalRevenue: number
  courseRevenue: number
  examRevenue: number
  ordersCount: number
  newStudents: number
  instructorBreakdown: AdminReportInstructorBreakdownResponse[] | null
}

export interface AdminTopProductResponse {
  rank: number
  productType: string
  productId: number
  title: string
  instructorName: string
  price: number
  totalEnrollments: number
  totalRevenue: number
}
