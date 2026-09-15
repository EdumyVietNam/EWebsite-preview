import type { JobProgressStatus } from '@/shared/constants'

export interface CourseDocumentUploadResponse {
  success: boolean
  data: {
    resourceId: number
    jobId: string
    status: JobProgressStatus
    message: string
  }
}
