import type { GeneralStatus } from '@/shared/constants'
import type { ISODateString } from '@/shared/types/iso-date-string'

/** Backend: CourseManagement EnrollmentCourseVM. */
export interface EnrollmentCourseResponse {
  courseId: number
  title: string
  thumbnailUrl: string | null
  price: number
  promotionPrice: number | null
  finalPrice: number
  totalExams: number
  enrolledAt: ISODateString
  status: GeneralStatus
}
