import type {
  CreateQuestionRequest,
  CreateUpdateQuestionRequest,
  QuestionPagingRequest,
  UpdateQuestionRequest,
} from "@/entities/dtos";
import type { QuestionResponse } from "@/entities/viewmodels";
import {
  buildEndpoint,
  courseApiClient,
  createApiRequester,
  type ApiCallOptions,
} from "@/shared/api";
import type { PagingResponse } from "@/shared/types";

const courseRequest = createApiRequester(courseApiClient);
const path = "/api/v2/Question";

export const questionApi = {
  create: (payload: CreateQuestionRequest, options?: ApiCallOptions) =>
    courseRequest<QuestionResponse>({
      method: "POST",
      url: path,
      data: payload,
      signal: options?.signal,
    }),
  createOrUpdate: (
    payload: CreateUpdateQuestionRequest,
    options?: ApiCallOptions,
  ) =>
    courseRequest<QuestionResponse[]>({
      method: "POST",
      url: `${path}/CreateOrUpdate`,
      data: payload,
      signal: options?.signal,
    }),
  getActive: (options?: ApiCallOptions) =>
    courseRequest<QuestionResponse[]>({
      method: "GET",
      url: path,
      signal: options?.signal,
    }),
  pagination: (payload: QuestionPagingRequest, options?: ApiCallOptions) =>
    courseRequest<PagingResponse<QuestionResponse>>({
      method: "POST",
      url: `${path}/Pagination`,
      data: payload,
      signal: options?.signal,
    }),
  getById: (id: number, options?: ApiCallOptions) =>
    courseRequest<QuestionResponse>({
      method: "GET",
      url: buildEndpoint(`${path}/:id`, { id }),
      signal: options?.signal,
    }),
  update: (
    id: number,
    payload: UpdateQuestionRequest,
    options?: ApiCallOptions,
  ) =>
    courseRequest<QuestionResponse>({
      method: "PUT",
      url: buildEndpoint(`${path}/:id`, { id }),
      data: payload,
      signal: options?.signal,
    }),
  delete: (id: number, options?: ApiCallOptions) =>
    courseRequest<void>({
      method: "DELETE",
      url: buildEndpoint(`${path}/:id`, { id }),
      signal: options?.signal,
    }),
} as const;
