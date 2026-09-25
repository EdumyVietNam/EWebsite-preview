import { mutationOptions, queryOptions, type QueryClient } from '@tanstack/react-query'
import {
  enrollmentApi,
  type CartPricingParams,
  type RemoveCartItemInput,
} from '@/entities/apis/course-module/enrollment.api'
import { invalidateKeys } from '@/entities/queries/shared'
import { courseMutationKeys } from '@/shared/api/query-keys/course-mutation-keys'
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

export const enrollmentMutationOptions = {
  removeCartItem: (queryClient: QueryClient) => mutationOptions({
    mutationKey: courseMutationKeys.enrollments.removeCartItem(),
    mutationFn: (input: RemoveCartItemInput) =>
      enrollmentApi.removeCartItem(input),
    meta: { showErrorToast: true },
    onSuccess: () => invalidateKeys(queryClient, courseQueryKeys.enrollments()),
  }),
} as const
