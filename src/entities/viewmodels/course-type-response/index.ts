import type { GeneralStatus } from '@/shared/constants'
import type { ISODateString } from '@/shared/types'

/** Backend: SystemManagement CatCourseTypeVM. */
export interface CourseTypeResponse {
  id: number
  code: string
  name: string
  description: string | null
  status: GeneralStatus
  createdAt: ISODateString
}
