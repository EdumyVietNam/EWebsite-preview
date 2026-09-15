import type { ChatMessageResponse } from '../chat-message-response'

export interface ChatMessageCursorResponse {
  records: ChatMessageResponse[]
  nextCursor: number | null
  hasMore: boolean
}
