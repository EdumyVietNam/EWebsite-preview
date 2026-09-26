import type { GeneralStatus } from '@/shared/constants'
import type { ISODateString } from '@/shared/types/iso-date-string'
import type { AttemptAnswerResponse } from '../attempt-answer-response'
import type { AttemptQuestionResponse } from '../attempt-question-response'

/** Backend: CourseManagement ExamAttemptVM. */
export interface ExamAttemptResponse {
  id: number
  examId: number
  userId: string
  startAt: ISODateString
  submitAt: ISODateString | null
  score: number | null
  passingScoreSnapshot: number | null
  totalCorrect: number | null
  totalQuestions: number | null
  status: GeneralStatus
  createdAt: ISODateString
  updatedAt: ISODateString | null
  questions: AttemptQuestionResponse[]
  answers: AttemptAnswerResponse[]
}
