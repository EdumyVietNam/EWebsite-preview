import type { VideoStatus } from '@/shared/constants'
import type { BaseEntity } from '@/shared/types/base-entity'
import type { Lesson } from './lesson.type'

export interface Video extends BaseEntity {
  hasStorage: boolean | null
  lessonId: number
  lesson: Lesson | null
  url: string | null
  youtubeEmbed: string | null
  title: string
  originalFileName: string | null
  originalFileSize: number | null
  tempFilePath: string | null
  encodedFileName: string | null
  encodedFileSize: number | null
  storagePath: string | null
  duration: number | null
  width: number | null
  height: number | null
  codec: string | null
  fps: number | null
  bitrate: number | null
  audioCodec: string | null
  audioBitrate: number | null
  videoStatus: VideoStatus
  errorMessage: string | null
  retryCount: number
  maxRetries: number
  jobId: string | null
  encoderPreset: string | null
}
