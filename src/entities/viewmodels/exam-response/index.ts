import type {
  BusinessStatus,
  ExamType,
  GeneralStatus,
} from '@/shared/constants'
import type { ISODateString } from '@/shared/types/iso-date-string'
import type { ExamRatingDistributionResponse } from '../exam-rating-distribution-response'

/** Backend: CourseManagement ExamVM. */
export interface ExamResponse {
  id: number
  title: string
  description: string | null
  creatorId: string
  courseId: number | null
  lessonId: number | null
  /** Tên khóa học chứa đề thi (BE ExamVM.CourseTitle, null khi đề lẻ). */
  courseTitle: string | null
  /** Alias của courseTitle, đúng tên contract Admin (BE CourseName). */
  courseName?: string | null
  /** Tên bài học chứa đề thi (BE LessonName, null khi không gắn lesson). */
  lessonName?: string | null
  price: number
  promotionPrice: number | null
  thumbnailUrl: string | null
  durationMinutes: number
  questionsPerAttempt: number
  maxScore: number
  passingScore: number | null
  status: GeneralStatus
  businessStatus: BusinessStatus
  createdAt: ISODateString
  updatedAt: ISODateString | null
  /** Present only when the current user has an active enrollment. */
  enrolledAt?: ISODateString
  createdBy: string | null
  totalQuestions: number
  averageRating: number | null
  totalReviews: number
  ratingDistribution: ExamRatingDistributionResponse
  instructorName: string | null
  instructorAvatarUrl: string | null
  /** Alias của instructorName, đúng tên contract Admin (BE CreatorName). */
  creatorName?: string | null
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
  sortOrder: number
  options: Array<{ id: number; content: string; isCorrect: boolean }>
}
