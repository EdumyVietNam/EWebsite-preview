import type { ISODateString } from '@/shared/types/iso-date-string'
import type { ApplicationUser } from './applicationUser.type'
import type { Notification } from './notification.type'

export interface UserNotification {
  notificationId: number
  notification: Notification | null
  userId: string
  user: ApplicationUser | null
  isRead: boolean
  readAt: ISODateString | null
  createdAt: ISODateString
}
