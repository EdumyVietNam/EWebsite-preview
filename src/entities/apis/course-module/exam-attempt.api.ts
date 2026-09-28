import type { ExamAttemptResponse } from "@/entities/viewmodels/exam-attempt-response";
import type { ExamResultResponse } from "@/entities/viewmodels/exam-result-response";
import { buildEndpoint } from "@/shared/api/endpoints";
import { courseApiClient } from "@/shared/api/axios";
import { createApiRequester } from "@/shared/api/request";
import { type ApiCallOptions } from "@/shared/api/options";
import type { PagingRequest } from "@/shared/types/paging-request";
import type { PagingResponse } from "@/shared/types/paging-response";

const courseRequest = createApiRequester(courseApiClient);
const path = "/api/v2/ExamAttempt";

export interface ExamAttemptFilters {
  userId?: string | null;
  examId?: number | null;
}

export const examAttemptApi = {
  getById: (id: number, options?: ApiCallOptions) =>
    courseRequest<ExamAttemptResponse>({
      method: "GET",
      url: buildEndpoint(`${path}/:id`, { id }),
      signal: options?.signal,
    }),
  getResult: (id: number, options?: ApiCallOptions) =>
    courseRequest<ExamResultResponse>({
      method: "GET",
      url: buildEndpoint(`${path}/:id/Result`, { id }),
      signal: options?.signal,
    }),
  pagination: (
    payload: PagingRequest,
    filters?: ExamAttemptFilters,
    options?: ApiCallOptions,
  ) =>
    courseRequest<PagingResponse<ExamAttemptResponse>>({
      method: "POST",
      url: `${path}/Pagination`,
      data: payload,
      params: filters,
      signal: options?.signal,
    }),
  delete: (id: number, options?: ApiCallOptions) =>
    courseRequest<void>({
      method: "DELETE",
      url: buildEndpoint(`${path}/:id`, { id }),
      signal: options?.signal,
    }),
} as const;
