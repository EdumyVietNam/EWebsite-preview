import { mutationOptions, queryOptions, type QueryClient } from '@tanstack/react-query'
import type { ChangeStatusRequest } from '@/entities/dtos/change-status-request'
import type { CreateSectionRequest } from '@/entities/dtos/create-section-request'
import type { SectionPagingRequest } from '@/entities/dtos/section-paging-request'
import type { UpdateSectionRequest } from '@/entities/dtos/update-section-request'
import { sectionApi } from '@/entities/apis/course-module/section.api'
import { courseMutationKeys } from '@/shared/api/query-keys/course-mutation-keys'
import { courseQueryKeys } from '@/shared/api/query-keys/course-query-keys'
import { invalidateKeys, type IdPayload } from '@/entities/queries/shared'

export const sectionQueryOptions = {
  getActive: () => queryOptions({
    queryKey: courseQueryKeys.activeSections(),
    queryFn: ({ signal }) => sectionApi.getActive({ signal }),
  }),
  pagination: (params: SectionPagingRequest) => {
    const request = { ...params }
    return queryOptions({
      queryKey: courseQueryKeys.sectionList(request),
      queryFn: ({ signal }) => sectionApi.pagination(request, { signal }),
    })
  },
  getById: (id: number) => queryOptions({
    queryKey: courseQueryKeys.sectionDetail(id),
    queryFn: ({ signal }) => sectionApi.getById(id, { signal }),
    enabled: id > 0,
  }),
} as const

const invalidateSections = (queryClient: QueryClient) =>
  invalidateKeys(queryClient, courseQueryKeys.sections(), courseQueryKeys.courses())

export const sectionMutationOptions = {
  create: (queryClient: QueryClient) => mutationOptions({
    mutationKey: courseMutationKeys.sections.create(),
    mutationFn: (payload: CreateSectionRequest) => sectionApi.create(payload),
    onSuccess: async () => invalidateSections(queryClient),
  }),
  update: (queryClient: QueryClient) => mutationOptions({
    mutationKey: courseMutationKeys.sections.update(),
    mutationFn: ({ id, payload }: IdPayload<UpdateSectionRequest>) => sectionApi.update(id, payload),
    onSuccess: async (_, { id }) => invalidateKeys(queryClient, courseQueryKeys.sections(), courseQueryKeys.sectionDetail(id), courseQueryKeys.courses()),
  }),
  changeStatus: (queryClient: QueryClient) => mutationOptions({
    mutationKey: courseMutationKeys.sections.changeStatus(),
    mutationFn: (payload: ChangeStatusRequest) => sectionApi.changeStatus(payload),
    onSuccess: async (_, payload) => invalidateKeys(queryClient, courseQueryKeys.sections(), courseQueryKeys.sectionDetail(payload.id), courseQueryKeys.courses()),
  }),
  delete: (queryClient: QueryClient) => mutationOptions({
    mutationKey: courseMutationKeys.sections.delete(),
    mutationFn: (id: number) => sectionApi.delete(id),
    onSuccess: async (_, id) => invalidateKeys(queryClient, courseQueryKeys.sections(), courseQueryKeys.sectionDetail(id), courseQueryKeys.courses()),
  }),
} as const
