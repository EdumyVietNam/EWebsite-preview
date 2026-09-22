import type { ActiveCourseResponse } from "@/entities/viewmodels/active-course-response";
import type { CourseProgressResponse } from "@/entities/viewmodels/course-progress-response";
import { buildEndpoint } from "@/shared/api/endpoints";
import { courseApiClient } from "@/shared/api/axios";
import { createApiRequester } from "@/shared/api/request";
import { type ApiCallOptions } from "@/shared/api/options";

const courseRequest = createApiRequester(courseApiClient);
const path = "/api/v2/CourseProgress";

export const courseProgressApi = {
  getByCourse: (courseId: number, options?: ApiCallOptions) =>
    courseRequest<CourseProgressResponse>({
      method: "GET",
      url: buildEndpoint(`${path}/:courseId`, { courseId }),
      signal: options?.signal,
    }),
  completeSection: (
    courseId: number,
    sectionId: number,
    options?: ApiCallOptions,
  ) =>
    courseRequest<string>({
      method: "PUT",
      url: buildEndpoint(`${path}/:courseId/section/:sectionId/complete`, {
        courseId,
        sectionId,
      }),
      signal: options?.signal,
    }),
  getMine: (options?: ApiCallOptions) =>
    courseRequest<ActiveCourseResponse[]>({
      method: "GET",
      url: `${path}/my`,
      signal: options?.signal,
    }),
} as const;
