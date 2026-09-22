import type { CreateSubjectCategoryRequest } from "@/entities/dtos/create-subject-category-request";
import type { SubjectCategoryResponse } from "@/entities/viewmodels/subject-category-response";
import { buildEndpoint } from "@/shared/api/endpoints";
import { createApiRequester } from "@/shared/api/request";
import { systemApiClient } from "@/shared/api/axios";
import { type ApiCallOptions } from "@/shared/api/options";
import type { PagingRequest } from "@/shared/types/paging-request";
import type { PagingResponse } from "@/shared/types/paging-response";

const request = createApiRequester(systemApiClient);
const path = "/api/v2/SubjectCategory";

export const catSubjectCategoryApi = {
  getActive: (options?: ApiCallOptions) =>
    request<SubjectCategoryResponse[]>({
      method: "GET",
      url: path,
      signal: options?.signal,
    }),
  pagination: (payload: PagingRequest, options?: ApiCallOptions) =>
    request<PagingResponse<SubjectCategoryResponse>>({
      method: "POST",
      url: `${path}/Pagination`,
      data: payload,
      signal: options?.signal,
    }),
  getById: (id: number, options?: ApiCallOptions) =>
    request<SubjectCategoryResponse>({
      method: "GET",
      url: buildEndpoint(`${path}/:id`, { id }),
      signal: options?.signal,
    }),
  create: (payload: CreateSubjectCategoryRequest, options?: ApiCallOptions) =>
    request<SubjectCategoryResponse>({
      method: "POST",
      url: path,
      data: payload,
      signal: options?.signal,
    }),
  update: (
    id: number,
    payload: CreateSubjectCategoryRequest,
    options?: ApiCallOptions,
  ) =>
    request<SubjectCategoryResponse>({
      method: "PUT",
      url: buildEndpoint(`${path}/:id`, { id }),
      data: payload,
      signal: options?.signal,
    }),
  delete: (id: number, options?: ApiCallOptions) =>
    request<void>({
      method: "DELETE",
      url: buildEndpoint(`${path}/:id`, { id }),
      signal: options?.signal,
    }),
} as const;
