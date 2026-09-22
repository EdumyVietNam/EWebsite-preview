import type { CreateGradingRuleRequest } from "@/entities/dtos/create-grading-rule-request";
import type { GradingRuleResponse } from "@/entities/viewmodels/grading-rule-response";
import { buildEndpoint } from "@/shared/api/endpoints";
import { createApiRequester } from "@/shared/api/request";
import { systemApiClient } from "@/shared/api/axios";
import { type ApiCallOptions } from "@/shared/api/options";
import type { PagingRequest } from "@/shared/types/paging-request";
import type { PagingResponse } from "@/shared/types/paging-response";

const request = createApiRequester(systemApiClient);
const path = "/api/v2/CatGradingRule";

export const catGradingRuleApi = {
  getActive: (options?: ApiCallOptions) =>
    request<GradingRuleResponse[]>({
      method: "GET",
      url: path,
      signal: options?.signal,
    }),
  pagination: (payload: PagingRequest, options?: ApiCallOptions) =>
    request<PagingResponse<GradingRuleResponse>>({
      method: "POST",
      url: `${path}/Pagination`,
      data: payload,
      signal: options?.signal,
    }),
  getById: (id: number, options?: ApiCallOptions) =>
    request<GradingRuleResponse>({
      method: "GET",
      url: buildEndpoint(`${path}/:id`, { id }),
      signal: options?.signal,
    }),
  create: (payload: CreateGradingRuleRequest, options?: ApiCallOptions) =>
    request<GradingRuleResponse>({
      method: "POST",
      url: path,
      data: payload,
      signal: options?.signal,
    }),
  update: (
    id: number,
    payload: CreateGradingRuleRequest,
    options?: ApiCallOptions,
  ) =>
    request<GradingRuleResponse>({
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
