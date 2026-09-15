import type { BaseEntity } from '@/shared/types'
import type { Course } from './course.type'

/** Backend: CAT_Tag. */
export interface Tag extends BaseEntity {
  courses: Course[]
}
