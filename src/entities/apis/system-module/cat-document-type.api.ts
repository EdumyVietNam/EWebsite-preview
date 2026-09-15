import type { CreateDocumentTypeRequest } from "@/entities/dtos";
import type { DocumentTypeResponse } from "@/entities/viewmodels";
import {
  buildEndpoint,
  createApiRequester,
  systemApiClient,
  type ApiCallOptions,
} from "@/shared/api";
import type { PagingRequest, PagingResponse } from "@/shared/types";

const request = createApiRequester(systemApiClient);
const path = "/api/v2/CatDocumentType";

export const catDocumentTypeApi = {
  getActive: (options?: ApiCallOptions) =>
    request<DocumentTypeResponse[]>({
      method: "GET",
      url: path,
      signal: options?.signal,
    }),
  pagination: (payload: PagingRequest, options?: ApiCallOptions) =>
    request<PagingResponse<DocumentTypeResponse>>({
      method: "POST",
      url: `${path}/Pagination`,
      data: payload,
      signal: options?.signal,
    }),
  getById: (id: number, options?: ApiCallOptions) =>
    request<DocumentTypeResponse>({
      method: "GET",
      url: buildEndpoint(`${path}/:id`, { id }),
      signal: options?.signal,
    }),
  create: (payload: CreateDocumentTypeRequest, options?: ApiCallOptions) =>
    request<DocumentTypeResponse>({
      method: "POST",
      url: path,
      data: payload,
      signal: options?.signal,
    }),
  update: (
    id: number,
    payload: CreateDocumentTypeRequest,
    options?: ApiCallOptions,
  ) =>
    request<DocumentTypeResponse>({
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
