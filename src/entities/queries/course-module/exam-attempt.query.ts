import { mutationOptions, queryOptions, type QueryClient } from '@tanstack/react-query'
import { examAttemptApi, type ExamAttemptFilters } from '@/entities/apis/course-module/exam-attempt.api'
import type { SaveProgressRequest } from '@/entities/dtos/save-progress-request'
import { courseMutationKeys } from '@/shared/api/query-keys/course-mutation-keys'
import { courseQueryKeys } from '@/shared/api/query-keys/course-query-keys'
import type { PagingRequest } from '@/shared/types/paging-request'
import { invalidateKeys, type AttemptPayload } from '@/entities/queries/shared'

export interface ExamAttemptPaginationParams {
  paging: PagingRequest
  filters?: ExamAttemptFilters
}

export const examAttemptQueryOptions = {
  getById: (id: number) =>
    queryOptions({
      queryKey: courseQueryKeys.examAttemptDetail(id),
      queryFn: ({ signal }) => examAttemptApi.getById(id, { signal }),
      enabled: id > 0,
    }),
  getResult: (id: number) =>
    queryOptions({
      queryKey: courseQueryKeys.examAttemptResult(id),
      queryFn: ({ signal }) => examAttemptApi.getResult(id, { signal }),
      enabled: id > 0,
    }),
  pagination: ({ paging, filters }: ExamAttemptPaginationParams) => {
    const request = { ...paging }
    const normalizedFilters = { ...filters }
    return queryOptions({
      queryKey: courseQueryKeys.examAttemptList(request, normalizedFilters),
      queryFn: ({ signal }) => examAttemptApi.pagination(request, normalizedFilters, { signal }),
    })
  },
  count: (examId: number, userId: string | null = null) => {
    const normalizedFilters: ExamAttemptFilters = { examId, userId }
    return queryOptions({
      queryKey: courseQueryKeys.examAttemptCount(examId, userId),
      queryFn: ({ signal }) => examAttemptApi.count(normalizedFilters, { signal }),
      enabled: examId > 0 && userId !== null,
    })
  },
} as const

export const examAttemptMutationOptions = {
  delete: (queryClient: QueryClient) =>
    mutationOptions({
      mutationKey: courseMutationKeys.examAttempts.delete(),
      mutationFn: (id: number) => examAttemptApi.delete(id),
      onSuccess: async (_, id) =>
        invalidateKeys(
          queryClient,
          courseQueryKeys.examAttempts(),
          courseQueryKeys.examAttemptDetail(id),
        ),
    }),
  saveProgress: () =>
    mutationOptions({
      mutationKey: courseMutationKeys.examAttempts.saveProgress(),
      mutationFn: ({ attemptId, payload }: AttemptPayload<SaveProgressRequest>) =>
        examAttemptApi.saveProgress(attemptId, payload),
    }),
} as const
