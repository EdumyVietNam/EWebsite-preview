import type { BaseEntity } from '@/shared/types/base-entity'
import type { ISODateString } from '@/shared/types/iso-date-string'
import type { ApplicationUser } from './applicationUser.type'
import type { Course } from './course.type'
import type { Exam } from './exam.type'

export interface Certificate extends BaseEntity {
  userId: string
  user: ApplicationUser | null
  courseId: number | null
  course: Course | null
  examId: number | null
  exam: Exam | null
  certificateNumber: string | null
  certificateUrl: string | null
  issuedAt: ISODateString
}
