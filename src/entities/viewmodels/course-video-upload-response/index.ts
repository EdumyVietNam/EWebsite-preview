import type { JobProgressStatus } from '@/shared/constants'

export interface CourseVideoUploadResponse {
  success: boolean
  data: {
    videoId: number
    jobId: string
    status: JobProgressStatus
    message: string
  }
}
