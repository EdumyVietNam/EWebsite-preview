import type { CreateProvinceRequest } from "@/entities/dtos/create-province-request";
import type { UpdateProvinceRequest } from "@/entities/dtos/update-province-request";
import type { ProvinceResponse } from "@/entities/viewmodels/province-response";
import type { ProvinceSeedResponse } from "@/entities/viewmodels/province-seed-response";
import { buildEndpoint } from "@/shared/api/endpoints";
import { createApiRequester } from "@/shared/api/request";
import { systemApiClient } from "@/shared/api/axios";
import { type ApiCallOptions } from "@/shared/api/options";
import type { PagingRequest } from "@/shared/types/paging-request";
import type { PagingResponse } from "@/shared/types/paging-response";

const request = createApiRequester(systemApiClient);
const path = "/api/v2/CatProvince";

export const catProvinceApi = {
  seed: (options?: ApiCallOptions) =>
    request<ProvinceSeedResponse>({
      method: "POST",
      url: `${path}/Seed`,
      signal: options?.signal,
    }),
  getActive: (options?: ApiCallOptions) =>
    request<ProvinceResponse[]>({
      method: "GET",
      url: path,
      signal: options?.signal,
    }),
  pagination: (payload: PagingRequest, options?: ApiCallOptions) =>
    request<PagingResponse<ProvinceResponse>>({
      method: "POST",
      url: `${path}/Pagination`,
      data: payload,
      signal: options?.signal,
    }),
  getById: (id: number, options?: ApiCallOptions) =>
    request<ProvinceResponse>({
      method: "GET",
      url: buildEndpoint(`${path}/:id`, { id }),
      signal: options?.signal,
    }),
  create: (payload: CreateProvinceRequest, options?: ApiCallOptions) =>
    request<ProvinceResponse>({
      method: "POST",
      url: path,
      data: payload,
      signal: options?.signal,
    }),
  update: (
    id: number,
    payload: UpdateProvinceRequest,
    options?: ApiCallOptions,
  ) =>
    request<ProvinceResponse>({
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
