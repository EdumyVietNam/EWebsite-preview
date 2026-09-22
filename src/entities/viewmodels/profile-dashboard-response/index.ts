import type { ISODateString } from '@/shared/types/iso-date-string'

/** Backend: ProfileDashboardVM and its recent enrollment view models. */
export interface RecentCourseEnrollmentResponse {
  courseId: number
  title: string
  thumbnailUrl: string | null
  enrolledAt: ISODateString
  progress: number
}

export interface RecentExamEnrollmentResponse {
  examId: number
  title: string
  thumbnailUrl: string | null
  enrolledAt: ISODateString
  durationMinutes: number
}

export interface ProfileDashboardResponse {
  registeredCourseCount: number
  registeredExamCount: number
  cartCourseCount: number
  cartExamCount: number
  recentCourses: RecentCourseEnrollmentResponse[]
  recentExams: RecentExamEnrollmentResponse[]
}
