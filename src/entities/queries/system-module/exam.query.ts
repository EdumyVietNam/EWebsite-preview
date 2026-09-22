import { mutationOptions, queryOptions, type QueryClient } from '@tanstack/react-query'
import { systemExamApi } from '@/entities/apis/system-module/exam.api'
import { courseQueryKeys } from '@/shared/api/query-keys/course-query-keys'
import { systemMutationKeys } from '@/shared/api/query-keys/system-mutation-keys'
import { systemQueryKeys } from '@/shared/api/query-keys/system-query-keys'
import type { PagingRequest } from '@/shared/types/paging-request'
import { invalidateKeys } from '@/entities/queries/shared'

export const systemExamQueryOptions = {
  pagination: (params: PagingRequest) => {
    const request = { ...params }
    return queryOptions({
      queryKey: systemQueryKeys.examList(request),
      queryFn: ({ signal }) => systemExamApi.pagination(request, { signal }),
    })
  },
  getById: (id: number) => queryOptions({
    queryKey: systemQueryKeys.examDetail(id),
    queryFn: ({ signal }) => systemExamApi.getById(id, { signal }),
    enabled: id > 0,
  }),
} as const

export const systemExamMutationOptions = {
  delete: (queryClient: QueryClient) => mutationOptions({
    mutationKey: systemMutationKeys.exams.delete(),
    mutationFn: (id: number) => systemExamApi.delete(id),
    onSuccess: async (_, id) =>
      invalidateKeys(
        queryClient,
        systemQueryKeys.exams(),
        systemQueryKeys.examDetail(id),
        courseQueryKeys.exams(),
        courseQueryKeys.examDetail(id),
      ),
  }),
} as const
