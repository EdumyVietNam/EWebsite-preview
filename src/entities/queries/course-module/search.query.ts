import { queryOptions } from "@tanstack/react-query";
import { searchApi } from "@/entities/apis/course-module/search.api";
import type { GlobalSearchRequest } from "@/entities/dtos/global-search-request";
import { courseQueryKeys } from "@/shared/api/query-keys/course-query-keys";

export const searchQueryOptions = {
  search: (params: GlobalSearchRequest) => {
    const request = { keyword: params.keyword.trim() };
    return queryOptions({
      queryKey: courseQueryKeys.globalSearch(request),
      queryFn: ({ signal }) => searchApi.search(request, { signal }),
      enabled: request.keyword.length > 0,
      staleTime: 0,
      gcTime: 60_000,
      retry: false,
    });
  },
} as const;
