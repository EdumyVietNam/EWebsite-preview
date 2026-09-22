import type { BaseEntity } from '@/shared/types/base-entity'
import type { Course } from './course.type'

/** Backend: CAT_CourseType. */
export interface CourseType extends BaseEntity {
  courses: Course[]
}
