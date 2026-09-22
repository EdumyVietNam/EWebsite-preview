import type { OrderStatus } from '@/shared/constants'
import type { BaseEntity } from '@/shared/types/base-entity'
import type { ISODateString } from '@/shared/types/iso-date-string'
import type { ApplicationUser } from './applicationUser.type'
import type { Enrollment } from './enrollment.type'
import type { ExamEnrollment } from './examEnrollment.type'
import type { PaymentTransaction } from './paymentTransaction.type'
import type { Voucher } from './voucher.type'

export interface PaymentOrder extends BaseEntity {
  userId: string
  user: ApplicationUser | null
  subTotal: number
  discountAmount: number
  totalAmount: number
  voucherId: number | null
  voucher: Voucher | null
  orderStatus: OrderStatus
  accountNumber: string | null
  bankName: string | null
  qrUrl: string | null
  expiredAt: ISODateString | null
  paidAt: ISODateString | null
  cancelledAt: ISODateString | null
  transactions: PaymentTransaction[]
  enrollments: Enrollment[]
  examEnrollments: ExamEnrollment[]
}
