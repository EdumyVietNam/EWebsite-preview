/** Backend: CourseManagement ExamResultQuestionVM. */
export interface ExamResultQuestionResponse {
  questionId: number
  order: number
  content: string
  isCorrect: boolean
  selectedOptionIds: number[]
  correctOptionIds: number[]
}
