import type {
  CertificateVerifyResponse,
  GenerateCertificateRequest,
} from "@/entities/dtos";
import type { CertificateResponse } from "@/entities/viewmodels";
import {
  buildEndpoint,
  courseApiClient,
  createApiRequester,
  type ApiCallOptions,
} from "@/shared/api";

const courseRequest = createApiRequester(courseApiClient);
const path = "/api/v2/Certificate";

export const certificateApi = {
  generate: (payload: GenerateCertificateRequest, options?: ApiCallOptions) =>
    courseRequest<CertificateResponse>({
      method: "POST",
      url: `${path}/Generate`,
      data: payload,
      signal: options?.signal,
    }),
  getMine: (options?: ApiCallOptions) =>
    courseRequest<CertificateResponse[]>({
      method: "GET",
      url: `${path}/MyCertificates`,
      signal: options?.signal,
    }),
  getById: (id: number, options?: ApiCallOptions) =>
    courseRequest<CertificateResponse>({
      method: "GET",
      url: buildEndpoint(`${path}/:id`, { id }),
      signal: options?.signal,
    }),
  verify: (number: string, options?: ApiCallOptions) =>
    courseRequest<CertificateVerifyResponse>({
      method: "GET",
      url: buildEndpoint(`${path}/Verify/:number`, { number }),
      signal: options?.signal,
      skipAuth: true,
      skipTokenRefresh: true,
    }),
  delete: (id: number, options?: ApiCallOptions) =>
    courseRequest<void>({
      method: "DELETE",
      url: buildEndpoint(`${path}/:id`, { id }),
      signal: options?.signal,
    }),
} as const;
