import type { ISODateString } from '@/shared/types'

export interface ChatReadReceiptResponse {
  conversationId: number
  readerId: string
  upToMessageId: number
  readAt: ISODateString
  updatedCount: number
}
