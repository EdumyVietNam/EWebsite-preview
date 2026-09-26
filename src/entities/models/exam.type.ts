import type { BusinessStatus } from '@/shared/constants'
import type { BaseEntity } from '@/shared/types/base-entity'
import type { ApplicationUser } from './applicationUser.type'
import type { Certificate } from './certificate.type'
import type { Course } from './course.type'
import type { ExamAttempt } from './examAttempt.type'
import type { ExamCategory } from './examCategory.type'
import type { ExamComment } from './examComment.type'
import type { ExamEnrollment } from './examEnrollment.type'
import type { ExamQuestion } from './examQuestion.type'
import type { Lesson } from './lesson.type'

export interface Exam extends BaseEntity {
  title: string
  creatorId: string
  creator: ApplicationUser | null
  courseId: number | null
  course: Course | null
  examCategoryId: number | null
  examCategory: ExamCategory | null
  lessonId: number | null
  lesson: Lesson | null
  price: number
  promotionPrice: number | null
  thumbnailUrl: string | null
  durationMinutes: number
  questionsPerAttempt: number
  maxScore: number
  passingScore: number | null
  businessStatus: BusinessStatus
  examQuestions: ExamQuestion[]
  attempts: ExamAttempt[]
  enrollments: ExamEnrollment[]
  comments: ExamComment[]
  certificates: Certificate[]
}
