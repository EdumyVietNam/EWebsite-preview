import type { GeneralStatus } from '@/shared/constants'
import type { ISODateString } from '@/shared/types/iso-date-string'
import type { SystemCourseResponse } from '../system-course-response'

/** Backend: SystemManagement ExamVM. */
export interface SystemExamResponse {
  id: number
  title: string
  durationMinutes: number
  questionsPerAttempt: number
  maxScore: number
  passingScore: number | null
  status: GeneralStatus
  createdAt: ISODateString
  updatedAt: ISODateString | null
  totalQuestions: number
  courseId: number | null
  courseName: string | null
  course: SystemCourseResponse | null
  examCategoryId: number | null
  examCategoryName: string | null
}
