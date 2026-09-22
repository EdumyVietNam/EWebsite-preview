import type { ISODateString } from '@/shared/types/iso-date-string'
import type { UUID } from '@/shared/types/uuid'
import type { ApplicationUser } from './applicationUser.type'
import type { Conversation } from './conversation.type'

export interface ChatMessage {
  id: number
  clientMessageId: UUID
  conversationId: number
  conversation: Conversation | null
  senderId: string
  sender: ApplicationUser | null
  content: string
  isRead: boolean
  readAt: ISODateString | null
  createdAt: ISODateString
  updatedAt: ISODateString | null
}
