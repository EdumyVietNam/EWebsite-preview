import type { ISODateString } from '@/shared/types/iso-date-string'

/** Backend: SystemManagement UserNotificationVM. */
export interface UserNotificationResponse {
  notificationId: number
  userId: string
  title: string
  content: string
  templateData: string | null
  actionUrl: string | null
  entityType: string | null
  entityId: number | null
  typeCode: string
  typeName: string
  icon: string | null
  color: string | null
  isRead: boolean
  readAt: ISODateString | null
  createdAt: ISODateString
}
