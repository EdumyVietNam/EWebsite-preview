import { mutationOptions, queryOptions, type QueryClient } from '@tanstack/react-query'
import type { CourseCommentPagingRequest } from '@/entities/dtos/course-comment-paging-request'
import type { CreateCourseCommentRequest } from '@/entities/dtos/create-course-comment-request'
import type { UpdateCourseCommentRequest } from '@/entities/dtos/update-course-comment-request'
import { courseCommentApi } from '@/entities/apis/course-module/course-comment.api'
import { courseMutationKeys } from '@/shared/api/query-keys/course-mutation-keys'
import { courseQueryKeys } from '@/shared/api/query-keys/course-query-keys'
import type { PagingRequest } from '@/shared/types/paging-request'
import { invalidateKeys, type IdPayload } from '@/entities/queries/shared'

export interface CourseCommentRepliesParams {
  id: number
  paging: PagingRequest
}

export const courseCommentQueryOptions = {
  pagination: (params: CourseCommentPagingRequest) => {
    const request = { ...params }
    return queryOptions({
      queryKey: courseQueryKeys.courseCommentList(request),
      queryFn: ({ signal }) => courseCommentApi.pagination(request, { signal }),
    })
  },
  getById: (id: number) =>
    queryOptions({
      queryKey: courseQueryKeys.courseCommentDetail(id),
      queryFn: ({ signal }) => courseCommentApi.getById(id, { signal }),
      enabled: id > 0,
    }),
  getReplies: ({ id, paging }: CourseCommentRepliesParams) => {
    const request = { ...paging }
    return queryOptions({
      queryKey: courseQueryKeys.courseCommentReplies(id, request),
      queryFn: ({ signal }) => courseCommentApi.getReplies(id, request, { signal }),
      enabled: id > 0,
    })
  },
} as const

export const courseCommentMutationOptions = {
  create: (queryClient: QueryClient) =>
    mutationOptions({
      mutationKey: courseMutationKeys.courseComments.create(),
      mutationFn: (payload: CreateCourseCommentRequest) => courseCommentApi.create(payload),
      onSuccess: async () => invalidateKeys(queryClient, courseQueryKeys.courseComments()),
    }),
  update: (queryClient: QueryClient) =>
    mutationOptions({
      mutationKey: courseMutationKeys.courseComments.update(),
      mutationFn: ({ id, payload }: IdPayload<UpdateCourseCommentRequest>) => courseCommentApi.update(id, payload),
      onSuccess: async (_, { id }) =>
        invalidateKeys(
          queryClient,
          courseQueryKeys.courseComments(),
          courseQueryKeys.courseCommentDetail(id),
        ),
    }),
  delete: (queryClient: QueryClient) =>
    mutationOptions({
      mutationKey: courseMutationKeys.courseComments.delete(),
      mutationFn: (id: number) => courseCommentApi.delete(id),
      onSuccess: async (_, id) =>
        invalidateKeys(
          queryClient,
          courseQueryKeys.courseComments(),
          courseQueryKeys.courseCommentDetail(id),
        ),
    }),
} as const
