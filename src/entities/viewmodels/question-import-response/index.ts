import type { JobProgressStatus } from '@/shared/constants'

export interface QuestionImportResponse {
  success: boolean
  data: {
    jobId: string
    status: JobProgressStatus
    message: string
  }
}
