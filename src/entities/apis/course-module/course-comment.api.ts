import type { CourseCommentPagingRequest } from "@/entities/dtos/course-comment-paging-request";
import type { CreateCourseCommentRequest } from "@/entities/dtos/create-course-comment-request";
import type { UpdateCourseCommentRequest } from "@/entities/dtos/update-course-comment-request";
import type { CourseCommentResponse } from "@/entities/viewmodels/course-comment-response";
import { buildEndpoint } from "@/shared/api/endpoints";
import { courseApiClient } from "@/shared/api/axios";
import { createApiRequester } from "@/shared/api/request";
import { type ApiCallOptions } from "@/shared/api/options";
import type { PagingRequest } from "@/shared/types/paging-request";
import type { PagingResponse } from "@/shared/types/paging-response";

const courseRequest = createApiRequester(courseApiClient);
const path = "/api/v2/CourseComment";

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
    }),
  getById: (id: number, options?: ApiCallOptions) =>
    courseRequest<CourseCommentResponse>({
      method: "GET",
      url: buildEndpoint(`${path}/:id`, { id }),
      signal: options?.signal,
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
    }),
} as const;
