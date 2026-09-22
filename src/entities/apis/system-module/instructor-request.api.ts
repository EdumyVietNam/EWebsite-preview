import type { CreateInstructorRequestRequest } from '@/entities/dtos/create-instructor-request-request'
import type { InstructorRequestGroupedResponse, InstructorRequestPaginationResponse, InstructorRequestResponse } from '@/entities/viewmodels/instructor-request-response'
import { buildEndpoint } from '@/shared/api/endpoints'
import { createApiRequester } from '@/shared/api/request'
import { systemApiClient } from '@/shared/api/axios'
import { type ApiCallOptions } from '@/shared/api/options'
import type { PagingRequest } from '@/shared/types/paging-request'
import type { PagingResponse } from '@/shared/types/paging-response'

const request = createApiRequester(systemApiClient)
const path = '/api/v2/InstructorRequest'

export const instructorRequestApi = {
  getActive: (options?: ApiCallOptions) =>
    request<InstructorRequestResponse[]>({
      method: 'GET',
      url: path,
      signal: options?.signal,
    }),
  pagination: (payload: PagingRequest, options?: ApiCallOptions) =>
    request<PagingResponse<InstructorRequestPaginationResponse>>({
      method: 'POST',
      url: `${path}/Pagination`,
      data: payload,
      signal: options?.signal,
    }),
  getById: (id: number, options?: ApiCallOptions) =>
    request<InstructorRequestResponse>({
      method: 'GET',
      url: buildEndpoint(`${path}/:id`, { id }),
      signal: options?.signal,
    }),
  create: (payload: CreateInstructorRequestRequest, options?: ApiCallOptions) =>
    request<InstructorRequestResponse>({
      method: 'POST',
      url: path,
      data: payload,
      signal: options?.signal,
    }),
  update: (
    id: number,
    payload: CreateInstructorRequestRequest,
    options?: ApiCallOptions,
  ) =>
    request<InstructorRequestResponse>({
      method: 'PUT',
      url: buildEndpoint(`${path}/:id`, { id }),
      data: payload,
      signal: options?.signal,
    }),
  getGroupedByStatus: (options?: ApiCallOptions) =>
    request<InstructorRequestGroupedResponse>({
      method: 'GET',
      url: `${path}/grouped-by-status`,
      signal: options?.signal,
    }),
  getMyGroupedByStatus: (options?: ApiCallOptions) =>
    request<InstructorRequestGroupedResponse>({
      method: 'GET',
      url: `${path}/my/grouped-by-status`,
      signal: options?.signal,
    }),
} as const
