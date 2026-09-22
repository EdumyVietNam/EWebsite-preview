import type { ISODateString } from '@/shared/types/iso-date-string'

/** Backend: Payment PaymentOrderVM. OrderStatus is mapped to a string. */
export interface PaymentOrderResponse {
  id: number
  paymentCode: string
  subTotal: number
  discountAmount: number
  totalAmount: number
  voucherId: number | null
  orderStatus: string
  accountNumber: string | null
  bankName: string | null
  qrUrl: string | null
  expiredAt: ISODateString | null
  paidAt: ISODateString | null
  cancelledAt: ISODateString | null
  createdAt: ISODateString
}
