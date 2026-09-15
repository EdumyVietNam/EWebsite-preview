import type { BaseEntity } from '@/shared/types'
import type { ExamAttempt } from './examAttempt.type'
import type { Question } from './question.type'

export interface AttemptQuestion extends BaseEntity {
  attemptId: number
  attempt: ExamAttempt | null
  questionId: number
  question: Question | null
  order: number
}
