import type { Exam } from './exam.type'
import type { Question } from './question.type'

export interface ExamQuestion {
  examId: number
  exam: Exam | null
  questionId: number
  question: Question | null
  point: number
  sortOrder: number
}
