import { infiniteQueryOptions, mutationOptions, queryOptions, type QueryClient } from '@tanstack/react-query'
import type { CreateChatConversationRequest } from '@/entities/dtos/create-chat-conversation-request'
import type { CreateChatMessageRequest } from '@/entities/dtos/create-chat-message-request'
import type { UpdateChatReadRequest } from '@/entities/dtos/update-chat-read-request'
import { chatApi } from '@/entities/apis/system-module/chat.api'
import { systemMutationKeys } from '@/shared/api/query-keys/system-mutation-keys'
import { systemQueryKeys } from '@/shared/api/query-keys/system-query-keys'
import { PAGINATION_CONFIG } from '@/shared/constants/pagination'
import type { PagingRequest } from '@/shared/types/paging-request'
import { invalidateKeys, type IdPayload } from '@/entities/queries/shared'

export interface ChatMessagesParams {
  conversationId: number
  pageSize?: number
}

export const chatQueryOptions = {
  pagination: (params: PagingRequest) => {
    const request = { ...params }
    return queryOptions({
      queryKey: systemQueryKeys.chatConversationList(request),
      queryFn: ({ signal }) => chatApi.pagination(request, { signal }),
    })
  },
  getById: (id: number) => queryOptions({
    queryKey: systemQueryKeys.chatConversationDetail(id),
    queryFn: ({ signal }) => chatApi.getById(id, { signal }),
    enabled: id > 0,
  }),
  getMessages: ({
    conversationId,
    pageSize = PAGINATION_CONFIG.pageSize.messages,
  }: ChatMessagesParams) =>
    infiniteQueryOptions({
      queryKey: systemQueryKeys.chatMessages(conversationId, pageSize),
      queryFn: ({ pageParam, signal }) =>
        chatApi.getMessages(
          conversationId,
          { beforeMessageId: pageParam, pageSize },
          { signal },
        ),
      initialPageParam: null as number | null,
      getNextPageParam: (lastPage) =>
        lastPage.hasMore ? (lastPage.nextCursor ?? undefined) : undefined,
      enabled: conversationId > 0,
    }),
} as const

export const chatMutationOptions = {
  create: (queryClient: QueryClient) => mutationOptions({
    mutationKey: systemMutationKeys.chats.create(),
    mutationFn: (payload: CreateChatConversationRequest) => chatApi.create(payload),
    onSuccess: async (_, payload) =>
      invalidateKeys(
        queryClient,
        systemQueryKeys.chats(),
        systemQueryKeys.courseDetail(payload.courseId),
      ),
  }),
  sendMessage: (queryClient: QueryClient) => mutationOptions({
    mutationKey: systemMutationKeys.chats.sendMessage(),
    mutationFn: ({ id, payload }: IdPayload<CreateChatMessageRequest>) => chatApi.sendMessage(id, payload),
    onSuccess: async (_, { id }) =>
      invalidateKeys(
        queryClient,
        systemQueryKeys.chatConversationLists(),
        systemQueryKeys.chatConversationDetail(id),
        systemQueryKeys.chatMessagesRoot(id),
      ),
  }),
  markRead: (queryClient: QueryClient) => mutationOptions({
    mutationKey: systemMutationKeys.chats.markRead(),
    mutationFn: ({ id, payload }: IdPayload<UpdateChatReadRequest>) => chatApi.markRead(id, payload),
    onSuccess: async (_, { id }) =>
      invalidateKeys(
        queryClient,
        systemQueryKeys.chatConversationLists(),
        systemQueryKeys.chatConversationDetail(id),
        systemQueryKeys.chatMessagesRoot(id),
      ),
  }),
} as const
