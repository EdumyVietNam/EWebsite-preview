const paymentRootKey = ['payment'] as const

export const paymentQueryKeys = {
  all: paymentRootKey,
  orders: () => [...paymentRootKey, 'orders'] as const,
  order: (orderCode: string) =>
    [...paymentRootKey, 'orders', orderCode] as const,
  orderStatus: (orderCode: string) =>
    [...paymentRootKey, 'orders', orderCode, 'status'] as const,
} as const
