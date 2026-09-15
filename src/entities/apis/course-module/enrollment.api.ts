import type { EnrollmentResponse } from "@/entities/viewmodels";
import {
  courseApiClient,
  createApiRequester,
  type ApiCallOptions,
} from "@/shared/api";

const courseRequest = createApiRequester(courseApiClient);
const path = "/api/v2/Enrollment";

export const enrollmentApi = {
  getCart: (voucherCode?: string | null, options?: ApiCallOptions) =>
    courseRequest<EnrollmentResponse>({
      method: "GET",
      url: path,
      params: { voucherCode },
      signal: options?.signal,
    }),
} as const;
