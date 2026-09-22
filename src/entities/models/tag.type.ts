import type { BaseEntity } from '@/shared/types/base-entity'
import type { Course } from './course.type'

/** Backend: CAT_Tag. */
export interface Tag extends BaseEntity {
  courses: Course[]
}
