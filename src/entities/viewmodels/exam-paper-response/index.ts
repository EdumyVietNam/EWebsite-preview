import type { ISODateString } from '@/shared/types/iso-date-string'
import type { PaperQuestionResponse } from '../paper-question-response'

/** Backend: CourseManagement ExamPaperVM. */
export interface ExamPaperResponse {
  attemptId: number
  examId: number
  title: string
  durationMinutes: number
  totalPoints: number
  passingScore: number | null
  totalQuestions: number
  startAt: ISODateString
  questions: PaperQuestionResponse[]
}
