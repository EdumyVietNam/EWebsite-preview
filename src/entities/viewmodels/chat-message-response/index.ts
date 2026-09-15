import type { ISODateString, UUID } from '@/shared/types'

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
