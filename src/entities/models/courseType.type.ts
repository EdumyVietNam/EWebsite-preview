import type { BaseEntity } from '@/shared/types'
import type { Course } from './course.type'

/** Backend: CAT_CourseType. */
export interface CourseType extends BaseEntity {
  courses: Course[]
}
