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
  totalExams: number
  averageRating: number | null
  totalReviews: number
  totalStudents: number
  totalDurationMinutes: number | null
  instructorName: string | null
  instructorAvatarUrl: string | null
  description: string | null
  sections: CourseSectionResponse[]
}
