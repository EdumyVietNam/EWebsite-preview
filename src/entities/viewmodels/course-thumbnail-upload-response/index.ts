import type { JobProgressStatusName } from '@/shared/constants'

export interface CourseThumbnailUploadResponse {
  courseId: number
  jobId: string
  status: JobProgressStatusName
  message: string
}
