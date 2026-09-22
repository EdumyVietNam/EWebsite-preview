import type { CreateVoucherTypeRequest } from "@/entities/dtos/create-voucher-type-request";
import type { VoucherTypeResponse } from "@/entities/viewmodels/voucher-type-response";
import { buildEndpoint } from "@/shared/api/endpoints";
import { createApiRequester } from "@/shared/api/request";
import { systemApiClient } from "@/shared/api/axios";
import { type ApiCallOptions } from "@/shared/api/options";
import type { PagingRequest } from "@/shared/types/paging-request";
import type { PagingResponse } from "@/shared/types/paging-response";

const request = createApiRequester(systemApiClient);
const path = "/api/v2/VoucherType";

export const catVoucherTypeApi = {
  getActive: (options?: ApiCallOptions) =>
    request<VoucherTypeResponse[]>({
      method: "GET",
      url: path,
      signal: options?.signal,
    }),
  pagination: (payload: PagingRequest, options?: ApiCallOptions) =>
    request<PagingResponse<VoucherTypeResponse>>({
      method: "POST",
      url: `${path}/Pagination`,
      data: payload,
      signal: options?.signal,
    }),
  getById: (id: number, options?: ApiCallOptions) =>
    request<VoucherTypeResponse>({
      method: "GET",
      url: buildEndpoint(`${path}/:id`, { id }),
      signal: options?.signal,
    }),
  create: (payload: CreateVoucherTypeRequest, options?: ApiCallOptions) =>
    request<VoucherTypeResponse>({
      method: "POST",
      url: path,
      data: payload,
      signal: options?.signal,
    }),
  update: (
    id: number,
    payload: CreateVoucherTypeRequest,
    options?: ApiCallOptions,
  ) =>
    request<VoucherTypeResponse>({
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
