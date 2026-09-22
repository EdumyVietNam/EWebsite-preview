import type { GeneralStatus } from '@/shared/constants'
import type { ISODateString } from '@/shared/types/iso-date-string'

/** Backend: SystemManagement CatExamCategoryVM. */
export interface ExamCategoryResponse {
  id: number
  code: string
  name: string
  description: string | null
  isDefault: boolean
  sortOrder: number
  status: GeneralStatus
  createdAt: ISODateString
  parentId: number | null
  parent: ExamCategoryResponse | null
  children: ExamCategoryResponse[] | null
}
