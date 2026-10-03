import type { CertificateVerifyResponse } from "@/entities/dtos/certificate-verify-response";
import type { GenerateCertificateRequest } from "@/entities/dtos/generate-certificate-request";
import type { CertificateResponse } from "@/entities/viewmodels/certificate-response";
import type { MyCourseCertificateResponse } from "@/entities/viewmodels/my-course-certificate-response";
import { buildEndpoint } from "@/shared/api/endpoints";
import { courseApiClient } from "@/shared/api/axios";
import { createApiRequester } from "@/shared/api/request";
import { type ApiCallOptions } from "@/shared/api/options";

const courseRequest = createApiRequester(courseApiClient);
const path = "/api/v2/Certificate";

export const certificateApi = {
  getMyCourseCertificates: (options?: ApiCallOptions) =>
    courseRequest<MyCourseCertificateResponse[]>({
      method: "GET",
      url: `${path}/MyCourseCertificates`,
      signal: options?.signal,
    }),
  getMyCourseCertificatePdf: (id: number, options?: ApiCallOptions) =>
    courseRequest<Blob>({
      method: "GET",
      url: buildEndpoint(`${path}/MyCourseCertificates/:id/Pdf`, { id }),
      responseType: "blob",
      signal: options?.signal,
    }),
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
    }),
  delete: (id: number, options?: ApiCallOptions) =>
    courseRequest<void>({
      method: "DELETE",
      url: buildEndpoint(`${path}/:id`, { id }),
      signal: options?.signal,
    }),
} as const;
