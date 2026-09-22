import type { GeneralStatus } from '@/shared/constants'
import type { ISODateString } from '@/shared/types/iso-date-string'

/** Backend: SystemManagement CatGradingRuleVM. */
export interface GradingRuleResponse {
  id: number
  code: string
  name: string
  description: string | null
  minScore: number
  maxScore: number
  isPass: boolean
  isDefault: boolean
  sortOrder: number
  status: GeneralStatus
  createdAt: ISODateString
}
