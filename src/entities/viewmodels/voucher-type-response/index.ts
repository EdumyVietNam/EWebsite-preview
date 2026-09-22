import type { GeneralStatus } from '@/shared/constants'
import type { ISODateString } from '@/shared/types/iso-date-string'

/** Backend: SystemManagement CatVoucherTypeVM. */
export interface VoucherTypeResponse {
  id: number
  code: string
  name: string
  description: string | null
  isDefault: boolean
  sortOrder: number
  status: GeneralStatus
  createdAt: ISODateString
}
