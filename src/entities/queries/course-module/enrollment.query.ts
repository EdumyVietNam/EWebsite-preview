import { queryOptions } from '@tanstack/react-query'
import {
  enrollmentApi,
  type CartPricingParams,
} from '@/entities/apis/course-module/enrollment.api'
import { courseQueryKeys } from '@/shared/api/query-keys/course-query-keys'

export const enrollmentQueryOptions = {
  getCart: (params: CartPricingParams = {}) => {
    const request = {
      voucherCode: params.voucherCode?.trim() || null,
      courseIds: params.courseIds
        ? [...params.courseIds].sort((a, b) => a - b)
        : undefined,
      examIds: params.examIds
        ? [...params.examIds].sort((a, b) => a - b)
        : undefined,
    }

    return queryOptions({
      queryKey: courseQueryKeys.cart(request),
      queryFn: ({ signal }) => enrollmentApi.getCart(request, { signal }),
    })
  },
} as const
