import type { ISODateString } from '@/shared/types/iso-date-string'
import type { ExamResultQuestionResponse } from '../exam-result-question-response'

/** Backend: CourseManagement ExamResultVM. */
export interface ExamResultResponse {
  attemptId: number
  examId: number
  title: string
  userId: string
  startAt: ISODateString
  submitAt: ISODateString
  score: number
  totalPoints: number
  passingScore: number | null
  passed: boolean | null
  totalQuestions: number
  totalCorrect: number
  questions: ExamResultQuestionResponse[]
  certificateNumber: string | null
}
