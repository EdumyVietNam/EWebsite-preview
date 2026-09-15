import type { EnrollmentCourseResponse } from '../enrollment-course-response'
import type { EnrollmentExamResponse } from '../enrollment-exam-response'

/** Backend: CourseManagement EnrollmentVM. */
export interface EnrollmentResponse {
  totalItems: number
  subTotal: number
  voucherCode: string | null
  discountAmount: number
  totalAfterDiscount: number
  courses: EnrollmentCourseResponse[]
  exams: EnrollmentExamResponse[]
}
