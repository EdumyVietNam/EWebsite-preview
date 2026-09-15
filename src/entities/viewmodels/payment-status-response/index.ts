import type { OrderStatus } from '@/shared/constants'

/** Nested anonymous payload returned inside the global API response envelope. */
export interface PaymentStatusResponse {
  success: boolean
  data: {
    orderStatus: OrderStatus
  }
}
