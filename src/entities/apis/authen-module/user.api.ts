import type {
  UserDetailResponse,
  UserPaginationResponse,
} from "@/entities/viewmodels";
import {
  authApiClient,
  createApiRequester,
  type ApiCallOptions,
} from "@/shared/api";
import type { PagingRequest } from "@/shared/types";

const userRequest = createApiRequester(authApiClient);

export const userApi = {
  getCurrent: (options?: ApiCallOptions) =>
    userRequest<UserDetailResponse>({
      method: "GET",
      url: "/api/v2/User",
      signal: options?.signal,
    }),
  pagination: (payload: PagingRequest, options?: ApiCallOptions) =>
    userRequest<UserPaginationResponse>({
      method: "POST",
      url: "/api/v2/User/Pagingnation",
      data: payload,
      signal: options?.signal,
    }),
} as const;
