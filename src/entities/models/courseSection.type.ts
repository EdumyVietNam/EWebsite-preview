import type { BusinessStatus } from '@/shared/constants'
import type { BaseEntity } from '@/shared/types/base-entity'
import type { Course } from './course.type'
import type { Lesson } from './lesson.type'

export interface CourseSection extends BaseEntity {
  courseId: number
  course: Course | null
  title: string
  order: number
  isRequired: boolean
  totalLessons: number
  completedLessons: number
  businessStatus: BusinessStatus
  lessons: Lesson[]
}
