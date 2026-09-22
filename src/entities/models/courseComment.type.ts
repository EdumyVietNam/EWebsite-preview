import type { BaseEntity } from '@/shared/types/base-entity'
import type { ApplicationUser } from './applicationUser.type'
import type { Course } from './course.type'

export interface CourseComment extends BaseEntity {
  userId: string
  user: ApplicationUser | null
  courseId: number
  course: Course | null
  content: string
  parentCommentId: number | null
  parentComment: CourseComment | null
  rating: number | null
  replies: CourseComment[]
}
