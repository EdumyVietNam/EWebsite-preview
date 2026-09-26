import type { BaseEntity } from '@/shared/types/base-entity'
import type { ISODateString } from '@/shared/types/iso-date-string'
import type { ApplicationUser } from './applicationUser.type'
import type { AttemptAnswer } from './attemptAnswer.type'
import type { AttemptQuestion } from './attemptQuestion.type'
import type { Exam } from './exam.type'

export interface ExamAttempt extends BaseEntity {
  examId: number
  exam: Exam | null
  userId: string
  user: ApplicationUser | null
  startAt: ISODateString
  submitAt: ISODateString | null
  score: number | null
  passingScoreSnapshot: number | null
  totalCorrect: number | null
  totalQuestions: number | null
  attemptQuestions: AttemptQuestion[]
  attemptAnswers: AttemptAnswer[]
}
