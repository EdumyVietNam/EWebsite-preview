import type { BaseEntity } from '@/shared/types'
import type { Question } from './question.type'

export interface QuestionOption extends BaseEntity {
  questionId: number
  question: Question | null
  content: string
  isCorrect: boolean
}
