import type { GeneralStatus } from '@/shared/constants'
import type { ISODateString } from '@/shared/types/iso-date-string'

/** Backend: CourseManagement ExamCommentVM. */
export interface ExamCommentResponse {
  id: number
  userId: string
  userName: string | null
  userAvatar: string | null
  examId: number
  content: string
  parentCommentId: number | null
  rating: number | null
  createdAt: ISODateString
  updatedAt: ISODateString | null
  status: GeneralStatus
  replyCount: number
  replies: ExamCommentResponse[]
}
