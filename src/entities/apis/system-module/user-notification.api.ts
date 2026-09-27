import type { MarkNotificationsReadRequest } from "@/entities/dtos/mark-notifications-read-request";
import type { UserNotificationResponse } from "@/entities/viewmodels/user-notification-response";
import { buildEndpoint } from "@/shared/api/endpoints";
import { createApiRequester } from "@/shared/api/request";
import { systemApiClient } from "@/shared/api/axios";
import { type ApiCallOptions } from "@/shared/api/options";
import type { PagingRequest } from "@/shared/types/paging-request";
import type { PagingResponse } from "@/shared/types/paging-response";

const request = createApiRequester(systemApiClient);
const path = "/api/v2/UserNotification";

export const userNotificationApi = {
  unreadCount: (options?: ApiCallOptions) =>
    request<number>({
      method: "GET",
      url: `${path}/unread-count`,
      signal: options?.signal,
    }),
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
  markAllAsRead: (options?: ApiCallOptions) =>
    request<number>({
      method: "PUT",
      url: `${path}/read-all`,
      signal: options?.signal,
    }),
} as const;
