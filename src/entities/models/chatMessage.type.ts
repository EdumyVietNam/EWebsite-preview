import type { ISODateString, UUID } from '@/shared/types'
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
