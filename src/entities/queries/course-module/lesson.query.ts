import { mutationOptions, queryOptions, type QueryClient } from '@tanstack/react-query'
import type { ChangeStatusRequest } from '@/entities/dtos/change-status-request'
import type { CreateLessonRequest } from '@/entities/dtos/create-lesson-request'
import type { UpdateLessonRequest } from '@/entities/dtos/update-lesson-request'
import { lessonApi } from '@/entities/apis/course-module/lesson.api'
import { courseMutationKeys } from '@/shared/api/query-keys/course-mutation-keys'
import { courseQueryKeys } from '@/shared/api/query-keys/course-query-keys'
import { invalidateKeys, type IdPayload } from '@/entities/queries/shared'

export const lessonQueryOptions = {
  getBySection: (sectionId: number) =>
    queryOptions({
      queryKey: courseQueryKeys.lessonsBySection(sectionId),
      queryFn: ({ signal }) => lessonApi.getBySection(sectionId, { signal }),
      enabled: sectionId > 0,
    }),
  getById: (id: number) =>
    queryOptions({
      queryKey: courseQueryKeys.lessonDetail(id),
      queryFn: ({ signal }) => lessonApi.getById(id, { signal }),
      enabled: id > 0,
    }),
} as const

const invalidateLessons = (queryClient: QueryClient) =>
  invalidateKeys(queryClient, courseQueryKeys.lessons(), courseQueryKeys.sections(), courseQueryKeys.courses())

export const lessonMutationOptions = {
  create: (queryClient: QueryClient) => mutationOptions({
    mutationKey: courseMutationKeys.lessons.create(),
    mutationFn: (payload: CreateLessonRequest) => lessonApi.create(payload),
    onSuccess: async () => invalidateLessons(queryClient),
  }),
  update: (queryClient: QueryClient) => mutationOptions({
    mutationKey: courseMutationKeys.lessons.update(),
    mutationFn: ({ id, payload }: IdPayload<UpdateLessonRequest>) => lessonApi.update(id, payload),
    onSuccess: async (_, { id }) => invalidateKeys(queryClient, courseQueryKeys.lessons(), courseQueryKeys.lessonDetail(id), courseQueryKeys.sections(), courseQueryKeys.courses()),
  }),
  changeStatus: (queryClient: QueryClient) => mutationOptions({
    mutationKey: courseMutationKeys.lessons.changeStatus(),
    mutationFn: (payload: ChangeStatusRequest) => lessonApi.changeStatus(payload),
    onSuccess: async (_, payload) => invalidateKeys(queryClient, courseQueryKeys.lessons(), courseQueryKeys.lessonDetail(payload.id), courseQueryKeys.sections(), courseQueryKeys.courses()),
  }),
  delete: (queryClient: QueryClient) => mutationOptions({
    mutationKey: courseMutationKeys.lessons.delete(),
    mutationFn: (id: number) => lessonApi.delete(id),
    onSuccess: async (_, id) => invalidateKeys(queryClient, courseQueryKeys.lessons(), courseQueryKeys.lessonDetail(id), courseQueryKeys.sections(), courseQueryKeys.courses()),
  }),
} as const
