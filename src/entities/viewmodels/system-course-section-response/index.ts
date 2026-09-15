import type { SystemLessonResponse } from '../system-lesson-response'

/** Backend: SystemManagement CourseSectionVM. */
export interface SystemCourseSectionResponse {
  id: number
  title: string
  courseId: number
  lessons: SystemLessonResponse[]
}
