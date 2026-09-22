import { mutationOptions, queryOptions, type QueryClient } from '@tanstack/react-query'
import { courseProgressApi } from '@/entities/apis/course-module/course-progress.api'
import { courseMutationKeys } from '@/shared/api/query-keys/course-mutation-keys'
import { courseQueryKeys } from '@/shared/api/query-keys/course-query-keys'
import { invalidateKeys } from '@/entities/queries/shared'

export interface CompleteSectionVariables {
  courseId: number
  sectionId: number
}

export const courseProgressQueryOptions = {
  getByCourse: (courseId: number) =>
    queryOptions({
      queryKey: courseQueryKeys.courseProgress(courseId),
      queryFn: ({ signal }) => courseProgressApi.getByCourse(courseId, { signal }),
      enabled: courseId > 0,
    }),
  getMine: () =>
    queryOptions({
      queryKey: courseQueryKeys.myCourseProgress(),
      queryFn: ({ signal }) => courseProgressApi.getMine({ signal }),
    }),
} as const

export const courseProgressMutationOptions = {
  completeSection: (queryClient: QueryClient) =>
    mutationOptions({
      mutationKey: courseMutationKeys.courseProgress.completeSection(),
      mutationFn: ({ courseId, sectionId }: CompleteSectionVariables) =>
        courseProgressApi.completeSection(courseId, sectionId),
      onSuccess: async (_, { courseId }) =>
        invalidateKeys(
          queryClient,
          courseQueryKeys.courseProgress(courseId),
          courseQueryKeys.myCourseProgress(),
        ),
    }),
} as const
