import { mutationOptions, queryOptions, type QueryClient } from '@tanstack/react-query'
import type { CreateOrderRequest } from '@/entities/dtos/create-order-request'
import type { PaymentHistoryRequest } from '@/entities/dtos/payment-history-request'
import type { PaymentOrderManagementRequest } from '@/entities/dtos/payment-order-management-request'
import { paymentOrderApi } from '@/entities/apis/payment-module/payment-order.api'
import { OrderStatus } from '@/shared/constants'
import { courseQueryKeys } from '@/shared/api/query-keys/course-query-keys'
import { paymentMutationKeys } from '@/shared/api/query-keys/payment-mutation-keys'
import { paymentQueryKeys } from '@/shared/api/query-keys/payment-query-keys'
import { invalidateKeys } from '@/entities/queries/shared'

const POLL_INTERVAL_MS = 3_000

export const paymentOrderQueryOptions = {
  adminOrders: (params: PaymentOrderManagementRequest) => queryOptions({
    queryKey: paymentQueryKeys.adminOrders(params),
    queryFn: ({ signal }) => paymentOrderApi.adminOrders(params, { signal }),
  }),
  adminOrderDetail: (id: number) => queryOptions({
    queryKey: paymentQueryKeys.adminOrderDetail(id),
    queryFn: ({ signal }) => paymentOrderApi.adminOrderDetail(id, { signal }),
    enabled: id > 0,
  }),
  instructorOrderDetail: (id: number) => queryOptions({
    queryKey: paymentQueryKeys.instructorOrderDetail(id),
    queryFn: ({ signal }) => paymentOrderApi.instructorOrderDetail(id, { signal }),
    enabled: id > 0,
  }),
  history: (params: PaymentHistoryRequest) =>
    queryOptions({
      queryKey: paymentQueryKeys.orderHistory(params),
      queryFn: ({ signal }) => paymentOrderApi.history(params, { signal }),
    }),
  getByCode: (code: string) =>
    queryOptions({
      queryKey: paymentQueryKeys.order(code),
      queryFn: ({ signal }) => paymentOrderApi.getByCode(code, { signal }),
      enabled: code.length > 0,
    }),
  getStatus: (code: string) =>
    queryOptions({
      queryKey: paymentQueryKeys.orderStatus(code),
      queryFn: ({ signal }) => paymentOrderApi.getStatus(code, { signal }),
      enabled: code.length > 0,
      refetchInterval: (query) => {
        const status = query.state.data?.data.orderStatus
        return status === undefined || status === OrderStatus.Pending
          ? POLL_INTERVAL_MS
          : false
      },
    }),
} as const

export const paymentOrderMutationOptions = {
  create: (queryClient: QueryClient) =>
    mutationOptions({
      mutationKey: paymentMutationKeys.orders.create(),
      mutationFn: (payload: CreateOrderRequest) => paymentOrderApi.create(payload),
      meta: { showErrorToast: true },
      onSuccess: async () =>
        invalidateKeys(
          queryClient,
          paymentQueryKeys.orders(),
          courseQueryKeys.enrollments(),
        ),
    }),
} as const
