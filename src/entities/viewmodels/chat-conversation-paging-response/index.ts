import type { ChatConversationResponse } from '../chat-conversation-response'

export interface ChatConversationPagingResponse {
  pageNumber: number
  pageSize: number
  totalRecords: number
  records: ChatConversationResponse[]
}
