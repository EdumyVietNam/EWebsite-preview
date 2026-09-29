import type { PaperOptionResponse } from '../paper-option-response'

/** Backend: CourseManagement PaperQuestionVM. */
export interface PaperQuestionResponse {
  questionId: number
  content: string
  order: number
  options: PaperOptionResponse[]
  /** Saved draft answer on re-entry (reuse open attempt); null when unanswered. */
  selectedOptionId: number | null
}
