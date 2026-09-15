import type { SystemCourseResponse } from "@/entities/viewmodels";
import {
  buildEndpoint,
  createApiRequester,
  systemApiClient,
  type ApiCallOptions,
} from "@/shared/api";
import type { PagingRequest, PagingResponse } from "@/shared/types";

const request = createApiRequester(systemApiClient);
const path = "/api/v2/Course";

export const systemCourseApi = {
  getActive: (options?: ApiCallOptions) =>
    request<SystemCourseResponse[]>({
      method: "GET",
      url: path,
      signal: options?.signal,
    }),
  pagination: (payload: PagingRequest, options?: ApiCallOptions) =>
    request<PagingResponse<SystemCourseResponse>>({
      method: "POST",
      url: `${path}/Pagination`,
      data: payload,
      signal: options?.signal,
    }),
  getById: (id: number, options?: ApiCallOptions) =>
    request<SystemCourseResponse>({
      method: "GET",
      url: buildEndpoint(`${path}/:id`, { id }),
      signal: options?.signal,
    }),
  delete: (id: number, options?: ApiCallOptions) =>
    request<void>({
      method: "DELETE",
      url: buildEndpoint(`${path}/:id`, { id }),
      signal: options?.signal,
    }),
} as const;
