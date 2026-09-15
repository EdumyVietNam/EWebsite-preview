import type { JobProgressStatus } from '@/shared/constants'

export interface WordQuestionImportResponse {
  examId: number
  jobId: string
  status: JobProgressStatus
  message: string
}
