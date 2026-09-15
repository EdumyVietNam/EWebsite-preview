import type { ISODateString } from '@/shared/types'

/** Backend: CourseManagement CourseProgressVM. */
export interface CourseProgressResponse {
  courseId: number
  courseTitle: string
  totalSections: number
  completedSections: number
  totalLessons: number
  completedLessons: number
  progress: number
  completedAt: ISODateString | null
  isCertificateIssued: boolean
}
