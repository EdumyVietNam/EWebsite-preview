import type { UpdateUserRequest } from "@/entities/dtos/update-user-request";
import type { UserPaginationResponse } from "@/entities/viewmodels/user-pagination-response";
import { authApiClient } from "@/shared/api/axios";
import { buildEndpoint } from "@/shared/api/endpoints";
import { createApiRequester } from "@/shared/api/request";
import { type ApiCallOptions } from "@/shared/api/options";
import type { PagingRequest } from "@/shared/types/paging-request";

const userRequest = createApiRequester(authApiClient);

export const userApi = {
  pagination: (payload: PagingRequest, options?: ApiCallOptions) =>
    userRequest<UserPaginationResponse>({
      method: "POST",
      url: "/api/v2/User/Pagingnation",
      data: payload,
      signal: options?.signal,
    }),
  /** Admin-only; backend responds with 204 NoContent. */
  update: (userId: string, payload: UpdateUserRequest, options?: ApiCallOptions) =>
    userRequest<void>({
      method: "PUT",
      url: buildEndpoint("/api/v2/User/:userId", { userId }),
      data: payload,
      signal: options?.signal,
    }),
  /** Admin-only hard delete; backend responds with 204 NoContent. */
  hardDelete: (userId: string, options?: ApiCallOptions) =>
    userRequest<void>({
      method: "DELETE",
      url: buildEndpoint("/api/v2/User/:userId", { userId }),
      signal: options?.signal,
    }),
} as const;
