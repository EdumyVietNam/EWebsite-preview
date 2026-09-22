import type { BaseEntity } from '@/shared/types/base-entity'
import type { ExamAttempt } from './examAttempt.type'
import type { Question } from './question.type'
import type { QuestionOption } from './questionOption.type'

export interface AttemptAnswer extends BaseEntity {
  attemptId: number
  attempt: ExamAttempt | null
  questionId: number
  question: Question | null
  selectedOptionId: number | null
  selectedOption: QuestionOption | null
}
