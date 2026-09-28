import type {
  BusinessStatus,
  GeneralStatus,
  LessonType,
} from '@/shared/constants'
import type { ISODateString } from '@/shared/types/iso-date-string'
import type { ResourceResponse } from '../resource-response'

/** Backend: CourseManagement LessonVM. */
export interface LessonResponse {
  id: number
  title: string
  description: string | null
  sectionId: number
  order: number
  type: LessonType
  duration: number | null
  status: GeneralStatus
  businessStatus: BusinessStatus
  createdAt: ISODateString
  updatedAt: ISODateString | null
  resources: ResourceResponse[]
  articleContent: string | null
  videoUrl: string | null
  videoStatus: number | null
}
