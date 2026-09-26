import type { GeneralStatus } from '@/shared/constants'
import type { ISODateString } from '@/shared/types/iso-date-string'
import type { QuestionOptionResponse } from '../question-option-response'

/** Backend: CourseManagement QuestionVM. */
export interface QuestionResponse {
  id: number
  content: string
  creatorId: string
  status: GeneralStatus
  createdAt: ISODateString
  updatedAt: ISODateString | null
  createdBy: string | null
  sortOrder: number | null
  options: QuestionOptionResponse[]
}
