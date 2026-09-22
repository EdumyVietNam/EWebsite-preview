import type { ISODateString } from '@/shared/types/iso-date-string'
import type { UUID } from '@/shared/types/uuid'

export interface ChatMessageResponse {
  id: number
  clientMessageId: UUID
  conversationId: number
  senderId: string
  content: string
  isRead: boolean
  readAt: ISODateString | null
  createdAt: ISODateString
  updatedAt: ISODateString | null
}
