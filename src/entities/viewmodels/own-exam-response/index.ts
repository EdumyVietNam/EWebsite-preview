import type { ISODateString } from '@/shared/types'
import type { ExamResponse } from '../exam-response'

/** ExamVM enriched by Exam/OwnExamsPagination from ExamEnrollment. */
export interface OwnExamResponse extends ExamResponse {
  enrolledAt: ISODateString
}
