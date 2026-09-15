import { queryOptions } from '@tanstack/react-query'
import { enrollmentApi } from '@/entities/apis/course-module/enrollment.api'
import { courseQueryKeys } from '@/shared/api'

export const enrollmentQueryOptions = {
  getCart: (voucherCode?: string | null) =>
    queryOptions({
      queryKey: courseQueryKeys.cart(voucherCode),
      queryFn: ({ signal }) => enrollmentApi.getCart(voucherCode, { signal }),
    }),
} as const
