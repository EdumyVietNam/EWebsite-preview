import type { CreateInstructorApplicationRequirementRequest } from "@/entities/dtos";
import type { InstructorApplicationRequirementResponse } from "@/entities/viewmodels";
import {
  buildEndpoint,
  createApiRequester,
  systemApiClient,
  type ApiCallOptions,
} from "@/shared/api";
import type { PagingRequest, PagingResponse } from "@/shared/types";

const request = createApiRequester(systemApiClient);
const path = "/api/v2/CatInstructorApplicationRequirement";

export const catInstructorApplicationRequirementApi = {
  getActive: (options?: ApiCallOptions) =>
    request<InstructorApplicationRequirementResponse[]>({
      method: "GET",
      url: path,
      signal: options?.signal,
    }),
  pagination: (payload: PagingRequest, options?: ApiCallOptions) =>
    request<PagingResponse<InstructorApplicationRequirementResponse>>({
      method: "POST",
      url: `${path}/Pagination`,
      data: payload,
      signal: options?.signal,
    }),
  getById: (id: number, options?: ApiCallOptions) =>
    request<InstructorApplicationRequirementResponse>({
      method: "GET",
      url: buildEndpoint(`${path}/:id`, { id }),
      signal: options?.signal,
    }),
  create: (
    payload: CreateInstructorApplicationRequirementRequest,
    options?: ApiCallOptions,
  ) =>
    request<InstructorApplicationRequirementResponse>({
      method: "POST",
      url: path,
      data: payload,
      signal: options?.signal,
    }),
  update: (
    id: number,
    payload: CreateInstructorApplicationRequirementRequest,
    options?: ApiCallOptions,
  ) =>
    request<InstructorApplicationRequirementResponse>({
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
