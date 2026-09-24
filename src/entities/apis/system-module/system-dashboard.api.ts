import type { SystemDashboardRequest } from "@/entities/dtos/system-dashboard-request";
import type {
  InstructorDashboardResponse,
  SystemDashboardResponse,
} from "@/entities/viewmodels/system-dashboard-response";
import { systemApiClient } from "@/shared/api/axios";
import type { ApiCallOptions } from "@/shared/api/options";
import { createApiRequester } from "@/shared/api/request";

const request = createApiRequester(systemApiClient);
const path = "/api/v2/SystemDashboard";

export const systemDashboardApi = {
  overview: (payload: SystemDashboardRequest, options?: ApiCallOptions) =>
    request<SystemDashboardResponse>({
      method: "GET",
      url: path,
      params: payload,
      signal: options?.signal,
    }),
  instructorOverview: (
    payload: SystemDashboardRequest,
    options?: ApiCallOptions,
  ) =>
    request<InstructorDashboardResponse>({
      method: "GET",
      url: `${path}/instructor`,
      params: payload,
      signal: options?.signal,
    }),
} as const;
