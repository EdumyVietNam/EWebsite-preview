import type { GeneralStatus } from '@/shared/constants'
import type { ISODateString } from '@/shared/types/iso-date-string'
import type { ApplicationUser } from './applicationUser.type'
import type { Course } from './course.type'
import type { PaymentOrder } from './paymentOrder.type'

export interface Enrollment {
  userId: string
  user: ApplicationUser | null
  courseId: number
  course: Course | null
  enrolledAt: ISODateString
  completedAt: ISODateString | null
  progress: number
  status: GeneralStatus
  isCertificateIssued: boolean
  paymentOrderId: number | null
  paymentOrder: PaymentOrder | null
}
