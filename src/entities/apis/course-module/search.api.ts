import type { GlobalSearchRequest } from "@/entities/dtos/global-search-request";
import type { GlobalSearchResponse } from "@/entities/viewmodels/global-search-response";
import { courseApiClient } from "@/shared/api/axios";
import type { ApiCallOptions } from "@/shared/api/options";
import { createApiRequester } from "@/shared/api/request";

const courseRequest = createApiRequester(courseApiClient);

export const searchApi = {
  search: (params: GlobalSearchRequest, options?: ApiCallOptions) =>
    courseRequest<GlobalSearchResponse>({
      method: "GET",
      url: "/api/v2/Search",
      params,
      signal: options?.signal,
    }),
} as const;
