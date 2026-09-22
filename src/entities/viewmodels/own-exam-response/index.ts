import type { ISODateString } from '@/shared/types/iso-date-string'
import type { ExamResponse } from '../exam-response'

/** ExamVM enriched by Exam/OwnExamsPagination from ExamEnrollment. */
export interface OwnExamResponse extends ExamResponse {
  enrolledAt: ISODateString
}
