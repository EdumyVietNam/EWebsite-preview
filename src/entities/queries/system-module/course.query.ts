import { mutationOptions, queryOptions, type QueryClient } from '@tanstack/react-query'
import { systemCourseApi } from '@/entities/apis/system-module/course.api'
import { courseQueryKeys } from '@/shared/api/query-keys/course-query-keys'
import { systemMutationKeys } from '@/shared/api/query-keys/system-mutation-keys'
import { systemQueryKeys } from '@/shared/api/query-keys/system-query-keys'
import type { PagingRequest } from '@/shared/types/paging-request'
import { invalidateKeys } from '@/entities/queries/shared'

export const systemCourseQueryOptions = {
  getActive: () => queryOptions({
    queryKey: systemQueryKeys.activeCourses(),
    queryFn: ({ signal }) => systemCourseApi.getActive({ signal }),
  }),
  pagination: (params: PagingRequest) => {
    const request = { ...params }
    return queryOptions({
      queryKey: systemQueryKeys.courseList(request),
      queryFn: ({ signal }) => systemCourseApi.pagination(request, { signal }),
    })
  },
  getById: (id: number) => queryOptions({
    queryKey: systemQueryKeys.courseDetail(id),
    queryFn: ({ signal }) => systemCourseApi.getById(id, { signal }),
    enabled: id > 0,
  }),
} as const

export const systemCourseMutationOptions = {
  delete: (queryClient: QueryClient) => mutationOptions({
    mutationKey: systemMutationKeys.courses.delete(),
    mutationFn: (id: number) => systemCourseApi.delete(id),
    onSuccess: async (_, id) =>
      invalidateKeys(
        queryClient,
        systemQueryKeys.courses(),
        systemQueryKeys.courseDetail(id),
        courseQueryKeys.courses(),
        courseQueryKeys.courseDetail(id),
      ),
  }),
} as const
