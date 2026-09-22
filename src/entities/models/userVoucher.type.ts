import type { ISODateString } from '@/shared/types/iso-date-string'
import type { ApplicationUser } from './applicationUser.type'
import type { PaymentOrder } from './paymentOrder.type'
import type { Voucher } from './voucher.type'

export interface UserVoucher {
  userId: string
  user: ApplicationUser | null
  voucherId: number
  voucher: Voucher | null
  expireAt: ISODateString | null
  isUsed: boolean
  usedAt: ISODateString | null
  paymentOrderId: number | null
  paymentOrder: PaymentOrder | null
  createdAt: ISODateString
}
