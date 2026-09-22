import type {
  CourseJobType,
  JobProgressStatusName,
} from '@/shared/constants'
import type { ISODateString } from '@/shared/types/iso-date-string'

/** Anonymous response from Course JobController.TrackingProgress. */
export interface CourseJobProgressResponse {
  jobId: string
  type: CourseJobType
  status: JobProgressStatusName
  createdAt: ISODateString
  completedAt: ISODateString | null
  error: string | null
}
