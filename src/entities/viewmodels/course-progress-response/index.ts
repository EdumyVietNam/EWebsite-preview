import type { ISODateString } from '@/shared/types/iso-date-string'

/** Backend: CourseManagement CourseProgressVM. */
export interface CourseProgressResponse {
  courseId: number
  courseTitle: string
  totalSections: number
  completedSections: number
  completedSectionIds: number[]
  totalLessons: number
  completedLessons: number
  progress: number
  completedAt: ISODateString | null
  isCertificateIssued: boolean
}
