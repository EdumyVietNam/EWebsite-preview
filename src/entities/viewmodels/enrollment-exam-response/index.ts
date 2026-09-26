import type { GeneralStatus } from '@/shared/constants'
import type { ISODateString } from '@/shared/types/iso-date-string'

/** Backend: CourseManagement EnrollmentExamVM. */
export interface EnrollmentExamResponse {
  examId: number
  title: string
  thumbnailUrl: string | null
  durationMinutes: number
  maxScore: number
  questionsPerAttempt: number
  passingScore: number | null
  price: number
  promotionPrice: number | null
  finalPrice: number
  totalQuestions: number
  enrolledAt: ISODateString
  status: GeneralStatus
}
