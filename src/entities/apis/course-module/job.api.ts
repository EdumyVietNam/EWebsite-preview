import type { CourseJobProgressResponse } from "@/entities/viewmodels/course-job-progress-response";
import { buildEndpoint } from "@/shared/api/endpoints";
import { courseApiClient } from "@/shared/api/axios";
import { createApiRequester } from "@/shared/api/request";
import { type ApiCallOptions } from "@/shared/api/options";

const courseRequest = createApiRequester(courseApiClient);
const path = "/api/v2/Job";

export const jobApi = {
  trackingProgress: (jobId: string, options?: ApiCallOptions) =>
    courseRequest<CourseJobProgressResponse>({
      method: "GET",
      url: buildEndpoint(`${path}/TrackingProgress/:jobId`, { jobId }),
      signal: options?.signal,
    }),
} as const;
