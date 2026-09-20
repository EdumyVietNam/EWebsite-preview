import type {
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
  pagination: (payload: PagingRequest, options?: ApiCallOptions) =>
    userRequest<UserPaginationResponse>({
      method: "POST",
      url: "/api/v2/User/Pagingnation",
      data: payload,
      signal: options?.signal,
    }),
} as const;
