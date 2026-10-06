import type { ChangeStatusRequest } from "@/entities/dtos/change-status-request";
import type { CoursePagingRequest } from "@/entities/dtos/course-paging-request";
import type { CreateCourseRequest } from "@/entities/dtos/create-course-request";
import type { UpdateCourseRequest } from "@/entities/dtos/update-course-request";
import type { Enrollment } from "@/entities/models/enrollment.type";
import type { CourseDocumentUploadResponse } from "@/entities/viewmodels/course-document-upload-response";
import type { CourseResponse } from "@/entities/viewmodels/course-response";
import type { CreatorResponse } from "@/entities/viewmodels/creator-response";
import type { OwnCourseResponse } from "@/entities/viewmodels/own-course-response";
import type { CourseThumbnailUploadResponse } from "@/entities/viewmodels/course-thumbnail-upload-response";
import type { CourseVideoUploadResponse } from "@/entities/viewmodels/course-video-upload-response";
import { buildEndpoint } from "@/shared/api/endpoints";
import { courseApiClient } from "@/shared/api/axios";
import { createApiRequester } from "@/shared/api/request";
import { type ApiCallOptions, type UploadApiCallOptions } from "@/shared/api/options";
import type { PagingResponse } from "@/shared/types/paging-response";

const courseRequest = createApiRequester(courseApiClient);
const path = "/api/v2/Course";

export interface UploadCourseVideoInput {
  lessonId: number;
  file: File;
  encoderPreset?: string;
}

export interface UploadCourseThumbnailInput {
  id: number;
  file: File;
}

export interface UploadCourseDocumentInput {
  lessonId: number;
  file: File;
  documentTypeId?: number | null;
}

export interface CourseReadinessResponse {
  isReady: boolean;
  violations: string[];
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
  getInstructorById: (id: number, options?: ApiCallOptions) =>
    courseRequest<CourseResponse>({
      method: "GET",
      url: buildEndpoint(`${path}/Instructor/:id`, { id }),
      signal: options?.signal,
    }),
  getReviewById: (id: number, options?: ApiCallOptions) =>
    courseRequest<CourseResponse>({
      method: "GET",
      url: buildEndpoint(`${path}/Review/:id`, { id }),
      signal: options?.signal,
    }),
  getReadiness: (id: number, options?: ApiCallOptions) =>
    courseRequest<CourseReadinessResponse>({
      method: "GET",
      url: buildEndpoint(`${path}/Readiness/:id`, { id }),
      signal: options?.signal,
    }),
  submitForReview: (id: number, options?: ApiCallOptions) =>
    courseRequest<CourseResponse>({ method: "POST", url: buildEndpoint(`${path}/SubmitForReview/:id`, { id }), signal: options?.signal }),
  withdrawReview: (id: number, options?: ApiCallOptions) =>
    courseRequest<CourseResponse>({ method: "POST", url: buildEndpoint(`${path}/WithdrawReview/:id`, { id }), signal: options?.signal }),
  moveToDraft: (id: number, options?: ApiCallOptions) =>
    courseRequest<CourseResponse>({ method: "POST", url: buildEndpoint(`${path}/MoveToDraft/:id`, { id }), signal: options?.signal }),
  archive: (id: number, options?: ApiCallOptions) =>
    courseRequest<CourseResponse>({ method: "POST", url: buildEndpoint(`${path}/Archive/:id`, { id }), signal: options?.signal }),
  reviewPagination: (payload: CoursePagingRequest, options?: ApiCallOptions) =>
    courseRequest<PagingResponse<CourseResponse>>({ method: "POST", url: `${path}/ReviewPagination`, data: payload, signal: options?.signal }),
  getCreators: (
    params?: { keyword?: string | null; take?: number | null },
    options?: ApiCallOptions,
  ) =>
    courseRequest<CreatorResponse[]>({
      method: "GET",
      url: `${path}/Creators`,
      params: { keyword: params?.keyword ?? null, take: params?.take ?? null },
      signal: options?.signal,
    }),
  approve: (id: number, options?: ApiCallOptions) =>
    courseRequest<CourseResponse>({ method: "POST", url: buildEndpoint(`${path}/Approve/:id`, { id }), signal: options?.signal }),
  reject: (id: number, note: string, options?: ApiCallOptions) =>
    courseRequest<CourseResponse>({ method: "POST", url: buildEndpoint(`${path}/Reject/:id`, { id }), data: { note }, signal: options?.signal }),
  setActivation: (id: number, isActive: boolean, options?: ApiCallOptions) =>
    courseRequest<CourseResponse>({ method: "PUT", url: buildEndpoint(`${path}/Activation/:id`, { id }), data: { isActive }, signal: options?.signal }),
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
      url: buildEndpoint(`${path}/UploadThumbnail/:id`, {
        id: input.id,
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
