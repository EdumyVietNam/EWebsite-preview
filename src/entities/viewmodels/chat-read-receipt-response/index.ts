import type { ISODateString } from '@/shared/types/iso-date-string'

export interface ChatReadReceiptResponse {
  conversationId: number
  readerId: string
  upToMessageId: number
  readAt: ISODateString
  updatedCount: number
}
