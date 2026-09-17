import type {
  CreateExamCommentRequest,
  ExamCommentPagingRequest,
  UpdateExamCommentRequest,
} from "@/entities/dtos";
import type { ExamCommentResponse } from "@/entities/viewmodels";
import {
  buildEndpoint,
  courseApiClient,
  createApiRequester,
  type ApiCallOptions,
} from "@/shared/api";
import type { PagingResponse } from "@/shared/types";

const courseRequest = createApiRequester(courseApiClient);
const path = "/api/v2/ExamComment";

export const examCommentApi = {
  create: (payload: CreateExamCommentRequest, options?: ApiCallOptions) =>
    courseRequest<ExamCommentResponse>({
      method: "POST",
      url: path,
      data: payload,
      signal: options?.signal,
    }),
  update: (
    id: number,
    payload: UpdateExamCommentRequest,
    options?: ApiCallOptions,
  ) =>
    courseRequest<ExamCommentResponse>({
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
  getByExam: (examId: number, options?: ApiCallOptions) =>
    courseRequest<ExamCommentResponse[]>({
      method: "GET",
      url: `${path}/GetByExam`,
      params: { examId },
      signal: options?.signal,
    }),
  pagination: (payload: ExamCommentPagingRequest, options?: ApiCallOptions) =>
    courseRequest<PagingResponse<ExamCommentResponse>>({
      method: "POST",
      url: `${path}/Pagination`,
      data: payload,
      signal: options?.signal,
    }),
  getById: (id: number, options?: ApiCallOptions) =>
    courseRequest<ExamCommentResponse>({
      method: "GET",
      url: buildEndpoint(`${path}/:id`, { id }),
      signal: options?.signal,
    }),
  getByUser: (
    userId: string,
    examId?: number | null,
    options?: ApiCallOptions,
  ) =>
    courseRequest<ExamCommentResponse[]>({
      method: "GET",
      url: `${path}/GetByUser`,
      params: { userId, examId },
      signal: options?.signal,
    }),
} as const;
