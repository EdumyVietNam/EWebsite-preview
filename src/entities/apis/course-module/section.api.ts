import type { ChangeStatusRequest } from "@/entities/dtos/change-status-request";
import type { CreateSectionRequest } from "@/entities/dtos/create-section-request";
import type { SectionPagingRequest } from "@/entities/dtos/section-paging-request";
import type { UpdateSectionRequest } from "@/entities/dtos/update-section-request";
import type { CourseSectionResponse } from "@/entities/viewmodels/course-section-response";
import { buildEndpoint } from "@/shared/api/endpoints";
import { courseApiClient } from "@/shared/api/axios";
import { createApiRequester } from "@/shared/api/request";
import { type ApiCallOptions } from "@/shared/api/options";
import type { PagingResponse } from "@/shared/types/paging-response";

const courseRequest = createApiRequester(courseApiClient);
const path = "/api/v2/Section";

export const sectionApi = {
  create: (payload: CreateSectionRequest, options?: ApiCallOptions) =>
    courseRequest<CourseSectionResponse>({
      method: "POST",
      url: path,
      data: payload,
      signal: options?.signal,
    }),
  getActive: (options?: ApiCallOptions) =>
    courseRequest<CourseSectionResponse[]>({
      method: "GET",
      url: path,
      signal: options?.signal,
    }),
  pagination: (payload: SectionPagingRequest, options?: ApiCallOptions) =>
    courseRequest<PagingResponse<CourseSectionResponse>>({
      method: "POST",
      url: `${path}/Pagination`,
      data: payload,
      signal: options?.signal,
    }),
  getById: (id: number, options?: ApiCallOptions) =>
    courseRequest<CourseSectionResponse>({
      method: "GET",
      url: buildEndpoint(`${path}/:id`, { id }),
      signal: options?.signal,
    }),
  update: (
    id: number,
    payload: UpdateSectionRequest,
    options?: ApiCallOptions,
  ) =>
    courseRequest<CourseSectionResponse>({
      method: "PUT",
      url: buildEndpoint(`${path}/:id`, { id }),
      data: payload,
      signal: options?.signal,
    }),
  changeStatus: (payload: ChangeStatusRequest, options?: ApiCallOptions) =>
    courseRequest<CourseSectionResponse>({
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
