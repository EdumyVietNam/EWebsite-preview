import type { BaseEntity } from '@/shared/types/base-entity'
import type { Course } from './course.type'

/** Backend: CAT_SubjectCategory. */
export interface SubjectCategory extends BaseEntity {
  parentId: number | null
  parent: SubjectCategory | null
  children: SubjectCategory[]
  courses: Course[]
}
