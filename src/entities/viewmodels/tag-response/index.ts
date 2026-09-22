import type { GeneralStatus } from '@/shared/constants'
import type { ISODateString } from '@/shared/types/iso-date-string'

/** Backend: SystemManagement CatTagVM. */
export interface TagResponse {
  id: number
  code: string
  name: string
  description: string | null
  sortOrder: number
  status: GeneralStatus
  createdAt: ISODateString
}
