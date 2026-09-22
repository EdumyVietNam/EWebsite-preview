import type { BaseEntity } from '@/shared/types/base-entity'
import type { ApplicationUser } from './applicationUser.type'
import type { ExamQuestion } from './examQuestion.type'
import type { QuestionOption } from './questionOption.type'

export interface Question extends BaseEntity {
  content: string
  creatorId: string
  creator: ApplicationUser | null
  point: number
  options: QuestionOption[]
  examQuestions: ExamQuestion[]
}
