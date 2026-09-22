import type { BusinessStatus } from '@/shared/constants'
import type { BaseEntity } from '@/shared/types/base-entity'
import type { ApplicationUser } from './applicationUser.type'
import type { Certificate } from './certificate.type'
import type { Conversation } from './conversation.type'
import type { CourseComment } from './courseComment.type'
import type { CourseSection } from './courseSection.type'
import type { CourseType } from './courseType.type'
import type { Enrollment } from './enrollment.type'
import type { Exam } from './exam.type'
import type { SubjectCategory } from './subjectCategory.type'
import type { Tag } from './tag.type'

export interface Course extends BaseEntity {
  title: string
  price: number
  promotionPrice: number | null
  thumbnailUrl: string | null
  courseTypeId: number
  courseType: CourseType | null
  creatorId: string
  creator: ApplicationUser | null
  tagId: number | null
  tag: Tag | null
  subjectCategoryId: number | null
  subjectCategory: SubjectCategory | null
  businessStatus: BusinessStatus
  exams: Exam[]
  enrollments: Enrollment[]
  sections: CourseSection[]
  comments: CourseComment[]
  certificates: Certificate[]
  conversations: Conversation[]
}
