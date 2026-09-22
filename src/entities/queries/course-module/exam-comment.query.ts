import { mutationOptions, queryOptions, type QueryClient } from '@tanstack/react-query'
import type { CreateExamCommentRequest } from '@/entities/dtos/create-exam-comment-request'
import type { ExamCommentPagingRequest } from '@/entities/dtos/exam-comment-paging-request'
import type { UpdateExamCommentRequest } from '@/entities/dtos/update-exam-comment-request'
import { examCommentApi } from '@/entities/apis/course-module/exam-comment.api'
import { courseMutationKeys } from '@/shared/api/query-keys/course-mutation-keys'
import { courseQueryKeys } from '@/shared/api/query-keys/course-query-keys'
import { invalidateKeys, type IdPayload } from '@/entities/queries/shared'

export interface ExamCommentsByUserParams {
  userId: string
  examId?: number | null
}

export const examCommentQueryOptions = {
  getByExam: (examId: number) =>
    queryOptions({
      queryKey: courseQueryKeys.examCommentsByExam(examId),
      queryFn: ({ signal }) => examCommentApi.getByExam(examId, { signal }),
      enabled: examId > 0,
    }),
  pagination: (params: ExamCommentPagingRequest) => {
    const request = { ...params }
    return queryOptions({
      queryKey: courseQueryKeys.examCommentList(request),
      queryFn: ({ signal }) => examCommentApi.pagination(request, { signal }),
    })
  },
  getById: (id: number) =>
    queryOptions({
      queryKey: courseQueryKeys.examCommentDetail(id),
      queryFn: ({ signal }) => examCommentApi.getById(id, { signal }),
      enabled: id > 0,
    }),
  getByUser: ({ userId, examId }: ExamCommentsByUserParams) => {
    const filters = { userId, examId: examId ?? null }
    return queryOptions({
      queryKey: courseQueryKeys.examCommentsByUser(filters),
      queryFn: ({ signal }) => examCommentApi.getByUser(userId, examId, { signal }),
      enabled: userId.length > 0,
    })
  },
} as const

export const examCommentMutationOptions = {
  create: (queryClient: QueryClient) =>
    mutationOptions({
      mutationKey: courseMutationKeys.examComments.create(),
      mutationFn: (payload: CreateExamCommentRequest) => examCommentApi.create(payload),
      onSuccess: async () => invalidateKeys(queryClient, courseQueryKeys.examComments()),
    }),
  update: (queryClient: QueryClient) =>
    mutationOptions({
      mutationKey: courseMutationKeys.examComments.update(),
      mutationFn: ({ id, payload }: IdPayload<UpdateExamCommentRequest>) => examCommentApi.update(id, payload),
      onSuccess: async (_, { id }) =>
        invalidateKeys(
          queryClient,
          courseQueryKeys.examComments(),
          courseQueryKeys.examCommentDetail(id),
        ),
    }),
  delete: (queryClient: QueryClient) =>
    mutationOptions({
      mutationKey: courseMutationKeys.examComments.delete(),
      mutationFn: (id: number) => examCommentApi.delete(id),
      onSuccess: async (_, id) =>
        invalidateKeys(
          queryClient,
          courseQueryKeys.examComments(),
          courseQueryKeys.examCommentDetail(id),
        ),
    }),
} as const
