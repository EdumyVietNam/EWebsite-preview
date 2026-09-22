import type { CreateQuestionRequest } from "@/entities/dtos/create-question-request";
import type { CreateUpdateQuestionRequest } from "@/entities/dtos/create-update-question-request";
import type { QuestionPagingRequest } from "@/entities/dtos/question-paging-request";
import type { UpdateQuestionRequest } from "@/entities/dtos/update-question-request";
import type { QuestionResponse } from "@/entities/viewmodels/question-response";
import { buildEndpoint } from "@/shared/api/endpoints";
import { courseApiClient } from "@/shared/api/axios";
import { createApiRequester } from "@/shared/api/request";
import { type ApiCallOptions } from "@/shared/api/options";
import type { PagingResponse } from "@/shared/types/paging-response";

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
