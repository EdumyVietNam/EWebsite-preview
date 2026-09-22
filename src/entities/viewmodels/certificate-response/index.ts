import type { ISODateString } from '@/shared/types/iso-date-string'

/** Backend: CourseManagement CertificateVM. */
export interface CertificateResponse {
  id: number
  userId: string
  userName: string
  courseId: number | null
  courseTitle: string | null
  certificateNumber: string | null
  certificateUrl: string | null
  issuedAt: ISODateString
  completedAt: ISODateString | null
  status: string
}
