import type { CreateLevelRequest } from '@/entities/dtos/create-level-request'
import type { LevelResponse } from '@/entities/viewmodels/level-response'
import { buildEndpoint } from '@/shared/api/endpoints'
import { createApiRequester } from '@/shared/api/request'
import { systemApiClient } from '@/shared/api/axios'
import { type ApiCallOptions } from '@/shared/api/options'
import type { PagingRequest } from '@/shared/types/paging-request'
import type { PagingResponse } from '@/shared/types/paging-response'

const request = createApiRequester(systemApiClient)
const path = '/api/v2/CatLevel'

export const catLevelApi = {
  getActive: (options?: ApiCallOptions) =>
    request<LevelResponse[]>({
      method: 'GET',
      url: path,
      signal: options?.signal,
    }),
  pagination: (payload: PagingRequest, options?: ApiCallOptions) =>
    request<PagingResponse<LevelResponse>>({
      method: 'POST',
      url: `${path}/Pagination`,
      data: payload,
      signal: options?.signal,
    }),
  getById: (id: number, options?: ApiCallOptions) =>
    request<LevelResponse>({
      method: 'GET',
      url: buildEndpoint(`${path}/:id`, { id }),
      signal: options?.signal,
    }),
  create: (payload: CreateLevelRequest, options?: ApiCallOptions) =>
    request<LevelResponse>({
      method: 'POST',
      url: path,
      data: payload,
      signal: options?.signal,
    }),
  update: (id: number, payload: CreateLevelRequest, options?: ApiCallOptions) =>
    request<LevelResponse>({
      method: 'PUT',
      url: buildEndpoint(`${path}/:id`, { id }),
      data: payload,
      signal: options?.signal,
    }),
  delete: (id: number, options?: ApiCallOptions) =>
    request<void>({
      method: 'DELETE',
      url: buildEndpoint(`${path}/:id`, { id }),
      signal: options?.signal,
    }),
} as const
