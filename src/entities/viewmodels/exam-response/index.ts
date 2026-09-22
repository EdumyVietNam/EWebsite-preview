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
}
