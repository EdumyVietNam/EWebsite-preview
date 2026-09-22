import type { BaseEntity } from '@/shared/types/base-entity'
import type { NotificationType } from './notificationType.type'
import type { UserNotification } from './userNotification.type'

export interface Notification extends BaseEntity {
  notificationTypeId: number
  notificationType: NotificationType | null
  title: string
  content: string
  actionUrl: string | null
  entityType: string | null
  entityId: number | null
  isGlobal: boolean
  userNotifications: UserNotification[]
}
