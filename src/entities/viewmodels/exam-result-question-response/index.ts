/** Backend: CourseManagement ExamResultQuestionVM. */
export interface ExamResultQuestionResponse {
  questionId: number
  order: number
  content: string
  point: number
  isCorrect: boolean
  selectedOptionIds: number[]
  correctOptionIds: number[]
}
