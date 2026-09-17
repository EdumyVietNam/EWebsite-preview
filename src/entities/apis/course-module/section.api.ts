import type {
  ChangeStatusRequest,
  CreateSectionRequest,
  SectionPagingRequest,
  UpdateSectionRequest,
} from "@/entities/dtos";
import type { CourseSectionResponse } from "@/entities/viewmodels";
import {
  buildEndpoint,
  courseApiClient,
  createApiRequester,
  type ApiCallOptions,
} from "@/shared/api";
import type { PagingResponse } from "@/shared/types";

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
