const root = ['payment', 'mutations'] as const

export const paymentMutationKeys = {
  all: root,
  orders: {
    create: () => [...root, 'orders', 'create'] as const,
  },
} as const
