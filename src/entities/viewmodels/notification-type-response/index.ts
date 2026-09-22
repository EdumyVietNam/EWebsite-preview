import type { GeneralStatus } from '@/shared/constants'
import type { ISODateString } from '@/shared/types/iso-date-string'

/** Backend: SystemManagement CatNotificationTypeVM. */
export interface NotificationTypeResponse {
  id: number
  code: string
  name: string
  description: string | null
  icon: string | null
  color: string | null
  isDefault: boolean
  sortOrder: number
  status: GeneralStatus
  createdAt: ISODateString
}
