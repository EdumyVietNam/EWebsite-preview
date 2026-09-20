import type { GeneralStatus } from '@/shared/constants'
import type { ISODateString } from '@/shared/types'

/** Backend: SystemManagement CatLevelVM. */
export interface LevelResponse {
  id: number
  code: string
  name: string
  description: string | null
  isDefault: boolean
  sortOrder: number
  status: GeneralStatus
  createdAt: ISODateString
}
