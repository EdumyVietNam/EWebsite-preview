import type { ISODateString } from '@/shared/types'
import type { CourseResponse } from '../course-response'

/** CourseVM enriched by Course/OwnCoursesPagination from Enrollment. */
export interface OwnCourseResponse extends CourseResponse {
  enrolledAt: ISODateString
  progress: number
}
