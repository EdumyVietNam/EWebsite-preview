import type { BusinessStatus, GeneralStatus } from '@/shared/constants'
import type { ISODateString } from '@/shared/types/iso-date-string'
import type { CourseSectionResponse } from '../course-section-response'

/** Backend: CourseManagement CourseVM. */
export interface CourseResponse {
  id: number
  title: string
  price: number
  promotionPrice: number | null
  thumbnailUrl: string | null
  courseTypeId: number
  creatorId: string
  tagId: number | null
  subjectCategoryId: number | null
  status: GeneralStatus
  businessStatus: BusinessStatus
  createdAt: ISODateString
  updatedAt: ISODateString | null
  /** Present only when the current user has an active enrollment. */
  enrolledAt?: ISODateString
  submittedAt: ISODateString | null
  reviewedAt: ISODateString | null
  reviewedBy: string | null
  reviewNote: string | null
  /** Khóa học có cấp chứng chỉ hay không (BE suy từ CourseTypeId lúc tạo/sửa). */
  hasCertificate: boolean
  totalExams: number
  averageRating: number | null
  totalReviews: number
  totalStudents: number
  totalDurationMinutes: number | null
  instructorName: string | null
  instructorAvatarUrl: string | null
  /** Alias của instructorName, đúng tên contract Admin (BE CourseVM.CreatorName). */
  creatorName?: string | null
  /** Số chương (BE đếm từ Sections). */
  sectionCount?: number
  /** Tổng số bài học (BE đếm từ Sections[].Lessons). */
  lessonCount?: number
  /** Đề thi gắn khóa học (tối đa 20, BE enrich). */
  attachedExams?: CourseAttachedExamResponse[]
  description: string | null
  sections: CourseSectionResponse[]
}

export interface CourseAttachedExamResponse {
  id: number
  title: string
  lessonId: number | null
  lessonName: string | null
  businessStatus: BusinessStatus
  totalQuestions: number
}
