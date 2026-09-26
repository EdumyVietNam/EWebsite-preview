import type {
  BusinessStatus,
  ExamType,
  GeneralStatus,
} from '@/shared/constants'
import type { ISODateString } from '@/shared/types/iso-date-string'

/** Backend: CourseManagement ExamVM. */
export interface ExamResponse {
  id: number
  title: string
  description: string | null
  creatorId: string
  courseId: number | null
  lessonId: number | null
  price: number
  promotionPrice: number | null
  thumbnailUrl: string | null
  durationMinutes: number
  totalPoints: number
  passingScore: number | null
  status: GeneralStatus
  businessStatus: BusinessStatus
  createdAt: ISODateString
  updatedAt: ISODateString | null
  createdBy: string | null
  totalQuestions: number
  type: ExamType
  examCategoryId: number | null
  examCategoryName: string | null
  submittedAt: ISODateString | null
  reviewedAt: ISODateString | null
  reviewedBy: string | null
  reviewNote: string | null
  questions: ExamQuestionResponse[]
}

export interface ExamQuestionResponse {
  questionId: number
  content: string
  point: number
  sortOrder: number
  options: Array<{ id: number; content: string; isCorrect: boolean }>
}
