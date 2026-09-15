import type {
  CreateChatConversationRequest,
  CreateChatMessageRequest,
  UpdateChatReadRequest,
} from "@/entities/dtos";
import type {
  ChatConversationPagingResponse,
  ChatConversationResponse,
  ChatMessageCursorResponse,
  ChatMessageResponse,
  ChatReadReceiptResponse,
} from "@/entities/viewmodels";
import {
  buildEndpoint,
  createApiRequester,
  systemApiClient,
  type ApiCallOptions,
} from "@/shared/api";
import type { PagingRequest } from "@/shared/types";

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
