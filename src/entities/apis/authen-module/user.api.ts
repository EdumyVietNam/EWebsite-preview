import type { UpdateUserRequest } from "@/entities/dtos";
import type { UserPaginationResponse } from "@/entities/viewmodels";
import {
  authApiClient,
  buildEndpoint,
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
  /** Admin-only; backend responds with 204 NoContent. */
  update: (userId: string, payload: UpdateUserRequest, options?: ApiCallOptions) =>
    userRequest<void>({
      method: "PUT",
      url: buildEndpoint("/api/v2/User/:userId", { userId }),
      data: payload,
      signal: options?.signal,
    }),
} as const;
