import type { ChangeStatusRequest } from "@/entities/dtos/change-status-request";
import type { CreateLessonRequest } from "@/entities/dtos/create-lesson-request";
import type { UpdateLessonRequest } from "@/entities/dtos/update-lesson-request";
import type { LessonResponse } from "@/entities/viewmodels/lesson-response";
import { buildEndpoint } from "@/shared/api/endpoints";
import { courseApiClient } from "@/shared/api/axios";
import { createApiRequester } from "@/shared/api/request";
import { type ApiCallOptions } from "@/shared/api/options";

const courseRequest = createApiRequester(courseApiClient);
const path = "/api/v2/Lesson";

export const lessonApi = {
  getBySection: (sectionId: number, options?: ApiCallOptions) =>
    courseRequest<LessonResponse[]>({
      method: "GET",
      url: path,
      params: { sectionId },
      signal: options?.signal,
    }),
  getById: (id: number, options?: ApiCallOptions) =>
    courseRequest<LessonResponse>({
      method: "GET",
      url: buildEndpoint(`${path}/:id`, { id }),
      signal: options?.signal,
    }),
  create: (payload: CreateLessonRequest, options?: ApiCallOptions) =>
    courseRequest<LessonResponse>({
      method: "POST",
      url: path,
      data: payload,
      signal: options?.signal,
    }),
  update: (
    id: number,
    payload: UpdateLessonRequest,
    options?: ApiCallOptions,
  ) =>
    courseRequest<LessonResponse>({
      method: "PUT",
      url: buildEndpoint(`${path}/:id`, { id }),
      data: payload,
      signal: options?.signal,
    }),
  changeStatus: (payload: ChangeStatusRequest, options?: ApiCallOptions) =>
    courseRequest<LessonResponse>({
      method: "PUT",
      url: `${path}/ChangeStatus`,
      data: payload,
      signal: options?.signal,
    }),
  delete: (id: number, options?: ApiCallOptions) =>
    courseRequest<void>({
      method: "DELETE",
      url: buildEndpoint(`${path}/:id`, { id }),
      signal: options?.signal,
    }),
  saveArticle: (id: number, content: string, options?: ApiCallOptions) =>
    courseRequest<LessonResponse>({
      method: "PUT",
      url: buildEndpoint(`${path}/:id/Article`, { id }),
      data: { content },
      signal: options?.signal,
    }),
  saveYoutube: (id: number, url: string, options?: ApiCallOptions) =>
    courseRequest<LessonResponse>({
      method: "PUT",
      url: buildEndpoint(`${path}/:id/Youtube`, { id }),
      data: { url },
      signal: options?.signal,
    }),
} as const;
