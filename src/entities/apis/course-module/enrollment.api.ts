import type { EnrollmentResponse } from "@/entities/viewmodels";
import {
  courseApiClient,
  createApiRequester,
  type ApiCallOptions,
} from "@/shared/api";

const courseRequest = createApiRequester(courseApiClient);
const path = "/api/v2/Enrollment";

export interface CartPricingParams {
  voucherCode?: string | null;
  courseIds?: readonly number[];
  examIds?: readonly number[];
}

const buildCartParams = ({
  voucherCode,
  courseIds,
  examIds,
}: CartPricingParams) => {
  const params = new URLSearchParams();

  if (voucherCode) params.set("voucherCode", voucherCode);
  courseIds?.forEach((id) => params.append("courseIds", String(id)));
  examIds?.forEach((id) => params.append("examIds", String(id)));

  return params;
};

export const enrollmentApi = {
  getCart: (params: CartPricingParams = {}, options?: ApiCallOptions) =>
    courseRequest<EnrollmentResponse>({
      method: "GET",
      url: path,
      params: buildCartParams(params),
      signal: options?.signal,
    }),
} as const;
