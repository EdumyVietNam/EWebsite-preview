import type { GeneralStatus } from '@/shared/constants'
import type { ISODateString } from '@/shared/types/iso-date-string'
import type { SystemCourseSectionResponse } from '../system-course-section-response'

/** Backend: SystemManagement CourseVM. */
export interface SystemCourseResponse {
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
  createdAt: ISODateString
  updatedAt: ISODateString | null
  totalExams: number
  sections: SystemCourseSectionResponse[]
}
