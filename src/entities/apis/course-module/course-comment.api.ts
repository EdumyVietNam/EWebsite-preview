import type {
  CourseCommentPagingRequest,
  CreateCourseCommentRequest,
  UpdateCourseCommentRequest,
} from "@/entities/dtos";
import type { CourseCommentResponse } from "@/entities/viewmodels";
import {
  buildEndpoint,
  courseApiClient,
  createApiRequester,
  type ApiCallOptions,
} from "@/shared/api";
import type { PagingRequest, PagingResponse } from "@/shared/types";

const courseRequest = createApiRequester(courseApiClient);
const path = "/api/v2/CourseComment";
const publicRequest = { skipAuth: true, skipTokenRefresh: true } as const;

export const courseCommentApi = {
  create: (payload: CreateCourseCommentRequest, options?: ApiCallOptions) =>
    courseRequest<CourseCommentResponse>({
      method: "POST",
      url: path,
      data: payload,
      signal: options?.signal,
    }),
  pagination: (payload: CourseCommentPagingRequest, options?: ApiCallOptions) =>
    courseRequest<PagingResponse<CourseCommentResponse>>({
      method: "POST",
      url: `${path}/Pagination`,
      data: payload,
      signal: options?.signal,
      ...publicRequest,
    }),
  getById: (id: number, options?: ApiCallOptions) =>
    courseRequest<CourseCommentResponse>({
      method: "GET",
      url: buildEndpoint(`${path}/:id`, { id }),
      signal: options?.signal,
      ...publicRequest,
    }),
  update: (
    id: number,
    payload: UpdateCourseCommentRequest,
    options?: ApiCallOptions,
  ) =>
    courseRequest<CourseCommentResponse>({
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
  getReplies: (id: number, payload: PagingRequest, options?: ApiCallOptions) =>
    courseRequest<PagingResponse<CourseCommentResponse>>({
      method: "POST",
      url: buildEndpoint(`${path}/:id/Replies`, { id }),
      data: payload,
      signal: options?.signal,
      ...publicRequest,
    }),
} as const;
