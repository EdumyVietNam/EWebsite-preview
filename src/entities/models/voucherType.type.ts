import type { BaseEntity } from '@/shared/types'
import type { Voucher } from './voucher.type'

/** Backend: CAT_VoucherType. */
export interface VoucherType extends BaseEntity {
  vouchers: Voucher[]
}
