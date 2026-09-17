import type {
  ChangeStatusRequest,
  CreateLessonRequest,
  UpdateLessonRequest,
} from "@/entities/dtos";
import type { LessonResponse } from "@/entities/viewmodels";
import {
  buildEndpoint,
  courseApiClient,
  createApiRequester,
  type ApiCallOptions,
} from "@/shared/api";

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
} as const;
