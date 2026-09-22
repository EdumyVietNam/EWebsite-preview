import { mutationOptions, queryOptions, type QueryClient, type QueryKey } from '@tanstack/react-query'
import type { ApiCallOptions } from '@/shared/api/options'
import type { PagingRequest } from '@/shared/types/paging-request'
import type { PagingResponse } from '@/shared/types/paging-response'
import { invalidateKeys, type IdPayload } from '@/entities/queries/shared'

interface CatalogApi<TCreate, TUpdate, TResponse> {
  getActive: (options?: ApiCallOptions) => Promise<TResponse[]>
  pagination: (payload: PagingRequest, options?: ApiCallOptions) => Promise<PagingResponse<TResponse>>
  getById: (id: number, options?: ApiCallOptions) => Promise<TResponse>
  create: (payload: TCreate, options?: ApiCallOptions) => Promise<TResponse>
  update: (id: number, payload: TUpdate, options?: ApiCallOptions) => Promise<TResponse>
  delete: (id: number, options?: ApiCallOptions) => Promise<void>
}

interface CatalogQueryKeys {
  all: QueryKey
  active: () => QueryKey
  list: (params: Readonly<PagingRequest>) => QueryKey
  detail: (id: number) => QueryKey
}

interface CatalogMutationKeys {
  create: () => QueryKey
  update: () => QueryKey
  delete: () => QueryKey
}

export const createCatalogQueryOptions = <TCreate, TUpdate, TResponse>(
  api: CatalogApi<TCreate, TUpdate, TResponse>,
  keys: CatalogQueryKeys,
) => ({
  getActive: () => queryOptions({
    queryKey: keys.active(),
    queryFn: ({ signal }) => api.getActive({ signal }),
  }),
  pagination: (params: PagingRequest) => {
    const request = { ...params }
    return queryOptions({
      queryKey: keys.list(request),
      queryFn: ({ signal }) => api.pagination(request, { signal }),
    })
  },
  getById: (id: number) => queryOptions({
    queryKey: keys.detail(id),
    queryFn: ({ signal }) => api.getById(id, { signal }),
    enabled: id > 0,
  }),
})

export const createCatalogMutationOptions = <TCreate, TUpdate, TResponse>(
  api: CatalogApi<TCreate, TUpdate, TResponse>,
  queryKeys: CatalogQueryKeys,
  mutationKeys: CatalogMutationKeys,
) => ({
  create: (queryClient: QueryClient) => mutationOptions({
    mutationKey: mutationKeys.create(),
    mutationFn: (payload: TCreate) => api.create(payload),
    onSuccess: async () => invalidateKeys(queryClient, queryKeys.all),
  }),
  update: (queryClient: QueryClient) => mutationOptions({
    mutationKey: mutationKeys.update(),
    mutationFn: ({ id, payload }: IdPayload<TUpdate>) => api.update(id, payload),
    onSuccess: async (_, { id }) =>
      invalidateKeys(queryClient, queryKeys.all, queryKeys.detail(id)),
  }),
  delete: (queryClient: QueryClient) => mutationOptions({
    mutationKey: mutationKeys.delete(),
    mutationFn: (id: number) => api.delete(id),
    onSuccess: async (_, id) =>
      invalidateKeys(queryClient, queryKeys.all, queryKeys.detail(id)),
  }),
})
