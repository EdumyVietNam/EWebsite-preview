import type { BaseEntity, ISODateString } from '@/shared/types'
import type { UserVoucher } from './userVoucher.type'
import type { VoucherType } from './voucherType.type'

export interface Voucher extends BaseEntity {
  voucherTypeId: number
  voucherType: VoucherType | null
  discountType: number
  discountValue: number
  condition: string | null
  maxUsage: number
  currentUsage: number
  startDate: ISODateString | null
  endDate: ISODateString | null
  userVouchers: UserVoucher[]
}
