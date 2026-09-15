import type { BaseEntity, ISODateString } from '@/shared/types'
import type { ApplicationUser } from './applicationUser.type'
import type { ChatMessage } from './chatMessage.type'
import type { Course } from './course.type'

export interface Conversation extends BaseEntity {
  studentId: string
  student: ApplicationUser | null
  instructorId: string
  instructor: ApplicationUser | null
  courseId: number
  course: Course | null
  lastMessageAt: ISODateString | null
  lastMessageSnippet: string | null
  messages: ChatMessage[]
}
