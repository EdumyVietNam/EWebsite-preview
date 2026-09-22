import type { BaseEntity } from '@/shared/types/base-entity'
import type { ApplicationUser } from './applicationUser.type'
import type { Exam } from './exam.type'

export interface ExamComment extends BaseEntity {
  userId: string
  user: ApplicationUser | null
  examId: number
  exam: Exam | null
  content: string
  parentCommentId: number | null
  parentComment: ExamComment | null
  rating: number | null
  replies: ExamComment[]
}
