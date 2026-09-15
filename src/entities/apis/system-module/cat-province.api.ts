import type {
  CreateProvinceRequest,
  UpdateProvinceRequest,
} from "@/entities/dtos";
import type { ProvinceResponse } from "@/entities/viewmodels";
import {
  buildEndpoint,
  createApiRequester,
  systemApiClient,
  type ApiCallOptions,
} from "@/shared/api";
import type { PagingRequest, PagingResponse } from "@/shared/types";

const request = createApiRequester(systemApiClient);
const path = "/api/v2/CatProvince";

export const catProvinceApi = {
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
