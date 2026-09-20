import type { JobProgressStatusName } from '@/shared/constants'
import type { ISODateString } from '@/shared/types'

/** Response from System JobController.TrackingProgress. */
export interface SystemJobProgressResponse {
  jobId: string
  type: string
  status: JobProgressStatusName
  createdAt: ISODateString
  completedAt: ISODateString | null
  error: string | null
}
