import type { BusinessStatus } from '@/shared/constants'
import type { LessonResponse } from '../lesson-response'

/** Backend: CourseManagement CourseSectionVM. */
export interface CourseSectionResponse {
  id: number
  title: string
  description: string | null
  courseId: number
  order: number
  businessStatus: BusinessStatus
  lessons: LessonResponse[]
}
