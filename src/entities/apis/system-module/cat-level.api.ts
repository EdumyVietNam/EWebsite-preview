import type { CreateLevelRequest } from '@/entities/dtos'
import type { LevelResponse } from '@/entities/viewmodels'
import {
  buildEndpoint,
  createApiRequester,
  systemApiClient,
  type ApiCallOptions,
} from '@/shared/api'
import type { PagingRequest, PagingResponse } from '@/shared/types'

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
