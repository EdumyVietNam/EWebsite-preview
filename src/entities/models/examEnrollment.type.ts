import type { GeneralStatus } from '@/shared/constants'
import type { ISODateString } from '@/shared/types/iso-date-string'
import type { ApplicationUser } from './applicationUser.type'
import type { Exam } from './exam.type'
import type { PaymentOrder } from './paymentOrder.type'

export interface ExamEnrollment {
  userId: string
  user: ApplicationUser | null
  examId: number
  exam: Exam | null
  enrolledAt: ISODateString
  status: GeneralStatus
  paymentOrderId: number | null
  paymentOrder: PaymentOrder | null
}
