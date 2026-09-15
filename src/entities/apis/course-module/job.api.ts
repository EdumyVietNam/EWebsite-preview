import type { CourseJobProgressResponse } from "@/entities/viewmodels";
import {
  buildEndpoint,
  courseApiClient,
  createApiRequester,
  type ApiCallOptions,
} from "@/shared/api";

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
