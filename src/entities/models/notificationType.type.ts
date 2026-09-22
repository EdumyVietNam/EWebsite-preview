import type { BaseEntity } from '@/shared/types/base-entity'
import type { Notification } from './notification.type'

/** Backend: CAT_NotificationType. */
export interface NotificationType extends BaseEntity {
  icon: string | null
  color: string | null
  notifications: Notification[]
}
