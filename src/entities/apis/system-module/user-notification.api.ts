import type { MarkNotificationsReadRequest } from "@/entities/dtos";
import type { UserNotificationResponse } from "@/entities/viewmodels";
import {
  buildEndpoint,
  createApiRequester,
  systemApiClient,
  type ApiCallOptions,
} from "@/shared/api";
import type { PagingRequest, PagingResponse } from "@/shared/types";

const request = createApiRequester(systemApiClient);
const path = "/api/v2/UserNotification";

export const userNotificationApi = {
  pagination: (payload: PagingRequest, options?: ApiCallOptions) =>
    request<PagingResponse<UserNotificationResponse>>({
      method: "POST",
      url: `${path}/Pagination`,
      data: payload,
      signal: options?.signal,
    }),
  getById: (notificationId: number, options?: ApiCallOptions) =>
    request<UserNotificationResponse>({
      method: "GET",
      url: buildEndpoint(`${path}/:notificationId`, { notificationId }),
      signal: options?.signal,
    }),
  markAsRead: (
    payload: MarkNotificationsReadRequest,
    options?: ApiCallOptions,
  ) =>
    request<boolean>({
      method: "PUT",
      url: `${path}/read`,
      data: payload,
      signal: options?.signal,
    }),
} as const;
