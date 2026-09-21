import type {
  ChangeStatusRequest,
  CoursePagingRequest,
  CreateCourseRequest,
  UpdateCourseRequest,
} from "@/entities/dtos";
import type { Enrollment } from "@/entities/models";
import type {
  CourseDocumentUploadResponse,
  CourseResponse,
  OwnCourseResponse,
  CourseThumbnailUploadResponse,
  CourseVideoUploadResponse,
} from "@/entities/viewmodels";
import {
  buildEndpoint,
  courseApiClient,
  createApiRequester,
  type ApiCallOptions,
  type UploadApiCallOptions,
} from "@/shared/api";
import type { PagingResponse } from "@/shared/types";

const courseRequest = createApiRequester(courseApiClient);
const path = "/api/v2/Course";

export interface UploadCourseVideoInput {
  lessonId: number;
  file: File;
  encoderPreset?: string;
}

export interface UploadCourseThumbnailInput {
  courseId: number;
  file: File;
}

export interface UploadCourseDocumentInput {
  lessonId: number;
  file: File;
  documentTypeId?: number | null;
}

const fileForm = (file: File) => {
  const formData = new FormData();
  formData.append("file", file);
  return formData;
};

export const courseApi = {
  create: (payload: CreateCourseRequest, options?: ApiCallOptions) =>
    courseRequest<CourseResponse>({
      method: "POST",
      url: path,
      data: payload,
      signal: options?.signal,
    }),
  addToCart: (courseId: number, options?: ApiCallOptions) =>
    courseRequest<Enrollment>({
      method: "POST",
      url: buildEndpoint(`${path}/AddToCart/:courseId`, { courseId }),
      signal: options?.signal,
    }),
  getActive: (options?: ApiCallOptions) =>
    courseRequest<CourseResponse[]>({
      method: "GET",
      url: path,
      signal: options?.signal,
    }),
  pagination: (payload: CoursePagingRequest, options?: ApiCallOptions) =>
    courseRequest<PagingResponse<CourseResponse>>({
      method: "POST",
      url: `${path}/Pagination`,
      data: payload,
      signal: options?.signal,
    }),
  instructorPagination: (
    payload: CoursePagingRequest,
    options?: ApiCallOptions,
  ) =>
    courseRequest<PagingResponse<CourseResponse>>({
      method: "POST",
      url: `${path}/InstructorCoursePagination`,
      data: payload,
      signal: options?.signal,
    }),
  ownCoursesPagination: (payload: CoursePagingRequest, options?: ApiCallOptions) =>
    courseRequest<PagingResponse<OwnCourseResponse>>({
      method: "POST",
      url: `${path}/OwnCoursesPagination`,
      data: payload,
      signal: options?.signal,
    }),
  getById: (id: number, options?: ApiCallOptions) =>
    courseRequest<CourseResponse>({
      method: "GET",
      url: buildEndpoint(`${path}/:id`, { id }),
      signal: options?.signal,
    }),
  delete: (id: number, options?: ApiCallOptions) =>
    courseRequest<void>({
      method: "DELETE",
      url: buildEndpoint(`${path}/:id`, { id }),
      signal: options?.signal,
    }),
  disable: (id: number, options?: ApiCallOptions) =>
    courseRequest<void>({
      method: "DELETE",
      url: buildEndpoint(`${path}/Disable/:id`, { id }),
      signal: options?.signal,
    }),
  update: (payload: UpdateCourseRequest, options?: ApiCallOptions) =>
    courseRequest<CourseResponse>({
      method: "PUT",
      url: `${path}/Update`,
      data: payload,
      signal: options?.signal,
    }),
  changeStatus: (payload: ChangeStatusRequest, options?: ApiCallOptions) =>
    courseRequest<CourseResponse>({
      method: "PUT",
      url: `${path}/ChangeStatus`,
      data: payload,
      signal: options?.signal,
    }),
  uploadVideo: (
    input: UploadCourseVideoInput,
    options?: UploadApiCallOptions,
  ) =>
    courseRequest<CourseVideoUploadResponse>({
      method: "POST",
      url: buildEndpoint(`${path}/UploadVideo/:lessonId`, {
        lessonId: input.lessonId,
      }),
      data: fileForm(input.file),
      params: { encoderPreset: input.encoderPreset },
      signal: options?.signal,
      onUploadProgress: options?.onUploadProgress,
      timeout: options?.timeout,
    }),
  uploadThumbnail: (
    input: UploadCourseThumbnailInput,
    options?: UploadApiCallOptions,
  ) =>
    courseRequest<CourseThumbnailUploadResponse>({
      method: "POST",
      url: buildEndpoint(`${path}/UploadThumbnail/:courseId`, {
        courseId: input.courseId,
      }),
      data: fileForm(input.file),
      signal: options?.signal,
      onUploadProgress: options?.onUploadProgress,
      timeout: options?.timeout,
    }),
  uploadDocument: (
    input: UploadCourseDocumentInput,
    options?: UploadApiCallOptions,
  ) =>
    courseRequest<CourseDocumentUploadResponse>({
      method: "POST",
      url: buildEndpoint(`${path}/UploadDocument/:lessonId`, {
        lessonId: input.lessonId,
      }),
      data: fileForm(input.file),
      params: { documentTypeId: input.documentTypeId },
      signal: options?.signal,
      onUploadProgress: options?.onUploadProgress,
      timeout: options?.timeout,
    }),
} as const;
