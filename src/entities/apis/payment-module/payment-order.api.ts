import type { CreateOrderRequest } from "@/entities/dtos/create-order-request";
import type { PaymentOrderResponse } from "@/entities/viewmodels/payment-order-response";
import type { PaymentStatusResponse } from "@/entities/viewmodels/payment-status-response";
import { buildEndpoint } from "@/shared/api/endpoints";
import { createApiRequester } from "@/shared/api/request";
import { paymentApiClient } from "@/shared/api/axios";
import { type ApiCallOptions } from "@/shared/api/options";

const paymentOrderRequest = createApiRequester(paymentApiClient);
const paymentOrderPath = "/api/v2/PaymentOrder";

export const paymentOrderApi = {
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
