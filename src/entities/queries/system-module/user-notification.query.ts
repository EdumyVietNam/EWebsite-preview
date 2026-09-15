import { mutationOptions, queryOptions, type QueryClient } from '@tanstack/react-query'
import type { MarkNotificationsReadRequest } from '@/entities/dtos'
import { userNotificationApi } from '@/entities/apis/system-module/user-notification.api'
import { systemMutationKeys, systemQueryKeys } from '@/shared/api'
import type { PagingRequest } from '@/shared/types'
import { invalidateKeys } from '@/entities/queries/shared'

export const userNotificationQueryOptions = {
  pagination: (params: PagingRequest) => {
    const request = { ...params }
    return queryOptions({
      queryKey: systemQueryKeys.notificationList(request),
      queryFn: ({ signal }) => userNotificationApi.pagination(request, { signal }),
    })
  },
  getById: (notificationId: number) => queryOptions({
    queryKey: systemQueryKeys.notificationDetail(notificationId),
    queryFn: ({ signal }) => userNotificationApi.getById(notificationId, { signal }),
    enabled: notificationId > 0,
  }),
} as const

export const userNotificationMutationOptions = {
  markAsRead: (queryClient: QueryClient) => mutationOptions({
    mutationKey: systemMutationKeys.notifications.markAsRead(),
    mutationFn: (payload: MarkNotificationsReadRequest) => userNotificationApi.markAsRead(payload),
    onSuccess: async (_, payload) =>
      invalidateKeys(
        queryClient,
        systemQueryKeys.notifications(),
        ...payload.notificationIds.map((id) => systemQueryKeys.notificationDetail(id)),
      ),
  }),
} as const
