import { queryOptions } from '@tanstack/react-query'
import { userApi } from '@/entities/apis/authen-module/user.api'
import { authQueryKeys } from '@/shared/api'
import type { PagingRequest } from '@/shared/types'

export const userQueryOptions = {
  getCurrent: () =>
    queryOptions({
      queryKey: authQueryKeys.currentUser(),
      queryFn: ({ signal }) => userApi.getCurrent({ signal }),
    }),
  pagination: (params: PagingRequest) => {
    const request = { ...params }
    return queryOptions({
      queryKey: authQueryKeys.userList(request),
      queryFn: ({ signal }) => userApi.pagination(request, { signal }),
    })
  },
} as const
