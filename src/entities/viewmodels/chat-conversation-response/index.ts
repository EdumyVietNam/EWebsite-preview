import type { ISODateString } from '@/shared/types/iso-date-string'
import type { ChatParticipantResponse } from '../chat-participant-response'

export interface ChatConversationResponse {
  id: number
  courseId: number
  courseTitle: string
  otherParticipant: ChatParticipantResponse
  lastMessageAt: ISODateString | null
  lastMessageSnippet: string | null
  unreadCount: number
  createdAt: ISODateString
}
