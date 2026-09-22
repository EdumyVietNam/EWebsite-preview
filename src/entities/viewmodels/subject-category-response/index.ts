import type { GeneralStatus } from '@/shared/constants'
import type { ISODateString } from '@/shared/types/iso-date-string'

/** Backend: SystemManagement CatSubjectCategoryVM. */
export interface SubjectCategoryResponse {
  id: number
  code: string
  name: string
  description: string | null
  parentId: number | null
  parent: SubjectCategoryResponse | null
  isDefault: boolean
  sortOrder: number
  status: GeneralStatus
  createdAt: ISODateString
  children: SubjectCategoryResponse[] | null
}
