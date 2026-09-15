import type { VideoStatusName } from '@/shared/constants'

export interface CourseThumbnailUploadResponse {
  success: boolean
  data: {
    courseId: number
    jobId: string
    status: VideoStatusName
    message: string
  }
}
