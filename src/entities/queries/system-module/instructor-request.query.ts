import { mutationOptions, queryOptions, type QueryClient } from '@tanstack/react-query'
import type { CreateInstructorRequestRequest } from '@/entities/dtos/create-instructor-request-request'
import { instructorRequestApi } from '@/entities/apis/system-module/instructor-request.api'
import { invalidateKeys, type IdPayload } from '@/entities/queries/shared'
import { systemMutationKeys } from '@/shared/api/query-keys/system-mutation-keys'
import { systemQueryKeys } from '@/shared/api/query-keys/system-query-keys'
import type { PagingRequest } from '@/shared/types/paging-request'

export const instructorRequestQueryOptions = {
  getActive: () => queryOptions({
    queryKey: systemQueryKeys.activeInstructorRequests(),
    queryFn: ({ signal }) => instructorRequestApi.getActive({ signal }),
  }),
  pagination: (params: PagingRequest) => {
    const request = { ...params }
    return queryOptions({
      queryKey: systemQueryKeys.instructorRequestList(request),
      queryFn: ({ signal }) => instructorRequestApi.pagination(request, { signal }),
    })
  },
  getById: (id: number) => queryOptions({
    queryKey: systemQueryKeys.instructorRequestDetail(id),
    queryFn: ({ signal }) => instructorRequestApi.getById(id, { signal }),
    enabled: id > 0,
  }),
  getGroupedByStatus: () => queryOptions({
    queryKey: systemQueryKeys.instructorRequestsGrouped(),
    queryFn: ({ signal }) => instructorRequestApi.getGroupedByStatus({ signal }),
  }),
  getMyGroupedByStatus: () => queryOptions({
    queryKey: systemQueryKeys.myInstructorRequestsGrouped(),
    queryFn: ({ signal }) => instructorRequestApi.getMyGroupedByStatus({ signal }),
  }),
} as const

export const instructorRequestMutationOptions = {
  create: (queryClient: QueryClient) => mutationOptions({
    mutationKey: systemMutationKeys.instructorRequests.create(),
    mutationFn: (payload: CreateInstructorRequestRequest) => instructorRequestApi.create(payload),
    onSuccess: async () => invalidateKeys(queryClient, systemQueryKeys.instructorRequests()),
  }),
  update: (queryClient: QueryClient) => mutationOptions({
    mutationKey: systemMutationKeys.instructorRequests.update(),
    mutationFn: ({ id, payload }: IdPayload<CreateInstructorRequestRequest>) =>
      instructorRequestApi.update(id, payload),
    onSuccess: async () => invalidateKeys(queryClient, systemQueryKeys.instructorRequests()),
  }),
} as const
