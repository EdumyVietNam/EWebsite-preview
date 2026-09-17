import type { ExamAttemptResponse } from "@/entities/viewmodels";
import {
  buildEndpoint,
  courseApiClient,
  createApiRequester,
  type ApiCallOptions,
} from "@/shared/api";
import type { PagingRequest, PagingResponse } from "@/shared/types";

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
