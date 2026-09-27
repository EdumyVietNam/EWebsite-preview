import type { CreateOrderRequest } from "@/entities/dtos/create-order-request";
import type { PaymentHistoryRequest } from "@/entities/dtos/payment-history-request";
import type { PaymentOrderManagementRequest } from "@/entities/dtos/payment-order-management-request";
import type { PaymentHistoryResponse } from "@/entities/viewmodels/payment-history-response";
import type { InstructorPaymentOrderDetailResponse, PaymentOrderManagementDetailResponse, PaymentOrderManagementListResponse } from "@/entities/viewmodels/payment-order-management-response";
import type { PaymentOrderResponse } from "@/entities/viewmodels/payment-order-response";
import type { PaymentStatusResponse } from "@/entities/viewmodels/payment-status-response";
import { buildEndpoint } from "@/shared/api/endpoints";
import { createApiRequester } from "@/shared/api/request";
import { paymentApiClient } from "@/shared/api/axios";
import { type ApiCallOptions } from "@/shared/api/options";

const paymentOrderRequest = createApiRequester(paymentApiClient);
const paymentOrderPath = "/api/v2/PaymentOrder";

export const paymentOrderApi = {
  adminOrders: (params: PaymentOrderManagementRequest, options?: ApiCallOptions) =>
    paymentOrderRequest<PaymentOrderManagementListResponse>({
      method: "GET", url: `${paymentOrderPath}/admin/orders`, params, signal: options?.signal,
    }),
  adminOrderDetail: (id: number, options?: ApiCallOptions) =>
    paymentOrderRequest<PaymentOrderManagementDetailResponse>({
      method: "GET", url: buildEndpoint(`${paymentOrderPath}/admin/orders/:id`, { id }), signal: options?.signal,
    }),
  instructorOrderDetail: (id: number, options?: ApiCallOptions) =>
    paymentOrderRequest<InstructorPaymentOrderDetailResponse>({
      method: "GET", url: buildEndpoint(`${paymentOrderPath}/instructor/orders/:id`, { id }), signal: options?.signal,
    }),
  history: (params: PaymentHistoryRequest, options?: ApiCallOptions) =>
    paymentOrderRequest<PaymentHistoryResponse>({
      method: "GET",
      url: `${paymentOrderPath}/history`,
      params,
      signal: options?.signal,
    }),
  create: (payload: CreateOrderRequest, options?: ApiCallOptions) =>
    paymentOrderRequest<PaymentOrderResponse>({
      method: "POST",
      url: `${paymentOrderPath}/create`,
      data: payload,
      signal: options?.signal,
    }),
  getByCode: (code: string, options?: ApiCallOptions) =>
    paymentOrderRequest<PaymentOrderResponse>({
      method: "GET",
      url: buildEndpoint(`${paymentOrderPath}/GetOrderByCode/:code`, { code }),
      signal: options?.signal,
    }),
  getStatus: (code: string, options?: ApiCallOptions) =>
    paymentOrderRequest<PaymentStatusResponse>({
      method: "GET",
      url: buildEndpoint(`${paymentOrderPath}/GetPaymentOrderStatus/:code`, {
        code,
      }),
      signal: options?.signal,
    }),
} as const;
