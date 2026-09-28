/** Backend: CourseManagement ExamResultQuestionVM. */
export interface ExamResultQuestionOptionResponse {
  id: number
  content: string
}

/** Backend: CourseManagement ExamResultQuestionVM. */
export interface ExamResultQuestionResponse {
  questionId: number
  order: number
  content: string
  isCorrect: boolean
  selectedOptionIds: number[]
  correctOptionIds: number[]
  /**
   * Full option list with text. Optional until the backend ships it —
   * without this the review page can only show ids for attempts read via
   * history or deep-link (the paper cache only exists right after taking).
   */
  options?: ExamResultQuestionOptionResponse[] | null
}
