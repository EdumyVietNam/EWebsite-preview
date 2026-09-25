import type { BusinessStatus, LessonType } from '@/shared/constants'
import type { BaseEntity } from '@/shared/types/base-entity'
import type { CourseSection } from './courseSection.type'

export interface Lesson extends BaseEntity {
  title: string
  sectionId: number
  section: CourseSection | null
  order: number
  type: LessonType
  duration: number | null
  businessStatus: BusinessStatus
}
