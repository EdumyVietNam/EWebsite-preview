import type { PaperOptionResponse } from '../paper-option-response'

/** Backend: CourseManagement PaperQuestionVM. */
export interface PaperQuestionResponse {
  questionId: number
  content: string
  point: number
  order: number
  options: PaperOptionResponse[]
}
