import type { CreateOccupationRequest } from '@/entities/dtos/create-occupation-request'
import type { OccupationResponse } from '@/entities/viewmodels/occupation-response'
import { buildEndpoint } from '@/shared/api/endpoints'
import { createApiRequester } from '@/shared/api/request'
import { systemApiClient } from '@/shared/api/axios'
import { type ApiCallOptions } from '@/shared/api/options'
import type { PagingRequest } from '@/shared/types/paging-request'
import type { PagingResponse } from '@/shared/types/paging-response'

const request = createApiRequester(systemApiClient)
const path = '/api/v2/Occupation'

export const catOccupationApi = {
  getActive: (options?: ApiCallOptions) =>
    request<OccupationResponse[]>({
      method: 'GET',
      url: path,
      signal: options?.signal,
    }),
  pagination: (payload: PagingRequest, options?: ApiCallOptions) =>
    request<PagingResponse<OccupationResponse>>({
      method: 'POST',
      url: `${path}/Pagination`,
      data: payload,
      signal: options?.signal,
    }),
  getById: (id: number, options?: ApiCallOptions) =>
    request<OccupationResponse>({
      method: 'GET',
      url: buildEndpoint(`${path}/:id`, { id }),
      signal: options?.signal,
    }),
  create: (payload: CreateOccupationRequest, options?: ApiCallOptions) =>
    request<OccupationResponse>({
      method: 'POST',
      url: path,
      data: payload,
      signal: options?.signal,
    }),
  update: (
    id: number,
    payload: CreateOccupationRequest,
    options?: ApiCallOptions,
  ) =>
    request<OccupationResponse>({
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
