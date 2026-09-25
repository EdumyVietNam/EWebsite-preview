import { mutationOptions, queryOptions, type QueryClient } from '@tanstack/react-query'
import type { UpdateUserRequest } from '@/entities/dtos/update-user-request'
import { userApi } from '@/entities/apis/authen-module/user.api'
import { invalidateKeys } from '@/entities/queries/shared'
import { authMutationKeys } from '@/shared/api/query-keys/auth-mutation-keys'
import { authQueryKeys } from '@/shared/api/query-keys/auth-query-keys'
import type { PagingRequest } from '@/shared/types/paging-request'

export const userQueryOptions = {
  pagination: (params: PagingRequest) => {
    const request = { ...params }
    return queryOptions({
      queryKey: authQueryKeys.userList(request),
      queryFn: ({ signal }) => userApi.pagination(request, { signal }),
    })
  },
} as const

export const userMutationOptions = {
  update: (queryClient: QueryClient) => mutationOptions({
    mutationKey: authMutationKeys.updateUser(),
    mutationFn: ({ userId, payload }: { userId: string; payload: UpdateUserRequest }) =>
      userApi.update(userId, payload),
    onSuccess: () => invalidateKeys(
      queryClient,
      authQueryKeys.users(),
      authQueryKeys.profiles(),
    ),
  }),
  hardDelete: (queryClient: QueryClient) => mutationOptions({
    mutationKey: authMutationKeys.hardDeleteUser(),
    mutationFn: (userId: string) => userApi.hardDelete(userId),
    meta: { showErrorToast: true },
    onSuccess: () => invalidateKeys(
      queryClient,
      authQueryKeys.users(),
      authQueryKeys.profiles(),
    ),
  }),
} as const
