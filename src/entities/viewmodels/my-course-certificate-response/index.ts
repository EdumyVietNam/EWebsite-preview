import type { ISODateString } from '@/shared/types/iso-date-string'

export interface MyCourseCertificateResponse {
  id: number
  courseId: number
  courseTitle: string
  thumbnailUrl: string | null
  examId: number | null
  certificateNumber: string
  issuedAt: ISODateString
  completedAt: ISODateString | null
}
