import type { CreateOrderRequest } from "@/entities/dtos";
import type {
  PaymentOrderResponse,
  PaymentStatusResponse,
} from "@/entities/viewmodels";
import {
  buildEndpoint,
  createApiRequester,
  paymentApiClient,
  type ApiCallOptions,
} from "@/shared/api";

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
