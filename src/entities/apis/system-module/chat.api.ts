import type { CreateChatConversationRequest } from "@/entities/dtos/create-chat-conversation-request";
import type { CreateChatMessageRequest } from "@/entities/dtos/create-chat-message-request";
import type { UpdateChatReadRequest } from "@/entities/dtos/update-chat-read-request";
import type { ChatConversationPagingResponse } from "@/entities/viewmodels/chat-conversation-paging-response";
import type { ChatConversationResponse } from "@/entities/viewmodels/chat-conversation-response";
import type { ChatMessageCursorResponse } from "@/entities/viewmodels/chat-message-cursor-response";
import type { ChatMessageResponse } from "@/entities/viewmodels/chat-message-response";
import type { ChatReadReceiptResponse } from "@/entities/viewmodels/chat-read-receipt-response";
import { buildEndpoint } from "@/shared/api/endpoints";
import { createApiRequester } from "@/shared/api/request";
import { systemApiClient } from "@/shared/api/axios";
import { type ApiCallOptions } from "@/shared/api/options";
import type { PagingRequest } from "@/shared/types/paging-request";

const request = createApiRequester(systemApiClient);
const path = "/api/v2/Chat";

export interface ChatMessageCursorParams {
  beforeMessageId?: number | null;
  pageSize?: number;
}

export const chatApi = {
  create: (payload: CreateChatConversationRequest, options?: ApiCallOptions) =>
    request<ChatConversationResponse>({
      method: "POST",
      url: path,
      data: payload,
      signal: options?.signal,
    }),
  pagination: (payload: PagingRequest, options?: ApiCallOptions) =>
    request<ChatConversationPagingResponse>({
      method: "POST",
      url: `${path}/Pagination`,
      data: payload,
      signal: options?.signal,
    }),
  getById: (id: number, options?: ApiCallOptions) =>
    request<ChatConversationResponse>({
      method: "GET",
      url: buildEndpoint(`${path}/:id`, { id }),
      signal: options?.signal,
    }),
  getMessages: (
    id: number,
    params?: ChatMessageCursorParams,
    options?: ApiCallOptions,
  ) =>
    request<ChatMessageCursorResponse>({
      method: "GET",
      url: buildEndpoint(`${path}/:id/messages`, { id }),
      params,
      signal: options?.signal,
    }),
  sendMessage: (
    id: number,
    payload: CreateChatMessageRequest,
    options?: ApiCallOptions,
  ) =>
    request<ChatMessageResponse>({
      method: "POST",
      url: buildEndpoint(`${path}/:id/messages`, { id }),
      data: payload,
      signal: options?.signal,
    }),
  markRead: (
    id: number,
    payload: UpdateChatReadRequest,
    options?: ApiCallOptions,
  ) =>
    request<ChatReadReceiptResponse>({
      method: "PUT",
      url: buildEndpoint(`${path}/:id/read`, { id }),
      data: payload,
      signal: options?.signal,
    }),
} as const;
