import type { TransactionProcessStatus } from '@/shared/constants'
import type { BaseEntity } from '@/shared/types/base-entity'
import type { ISODateString } from '@/shared/types/iso-date-string'
import type { PaymentOrder } from './paymentOrder.type'

export interface PaymentTransaction extends BaseEntity {
  paymentOrderId: number | null
  paymentOrder: PaymentOrder | null
  gatewayTransactionId: string
  gateway: string | null
  accountNumber: string | null
  subAccount: string | null
  paymentCode: string | null
  content: string | null
  transferType: string | null
  transferAmount: number
  referenceCode: string | null
  transactionDate: ISODateString | null
  rawPayload: string | null
  processStatus: TransactionProcessStatus
  processedAt: ISODateString | null
}
