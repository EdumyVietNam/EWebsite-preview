import { queryOptions } from "@tanstack/react-query";
import { systemDashboardApi } from "@/entities/apis/system-module/system-dashboard.api";
import type { SystemDashboardRequest } from "@/entities/dtos/system-dashboard-request";
import { systemQueryKeys } from "@/shared/api/query-keys/system-query-keys";

export const systemDashboardQueryOptions = {
  overview: (params: SystemDashboardRequest) => {
    const request = { ...params };
    return queryOptions({
      queryKey: systemQueryKeys.dashboardOverview(request),
      queryFn: ({ signal }) => systemDashboardApi.overview(request, { signal }),
      staleTime: 60_000,
    });
  },
  instructorOverview: (params: SystemDashboardRequest) => {
    const request = { ...params };
    return queryOptions({
      queryKey: systemQueryKeys.instructorDashboardOverview(request),
      queryFn: ({ signal }) =>
        systemDashboardApi.instructorOverview(request, { signal }),
      staleTime: 60_000,
    });
  },
} as const;
