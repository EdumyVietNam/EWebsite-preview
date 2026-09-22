import type { BaseEntity } from '@/shared/types/base-entity'
import type { ISODateString } from '@/shared/types/iso-date-string'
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
