import { mutationOptions, queryOptions, type QueryClient } from '@tanstack/react-query'
import type { GenerateCertificateRequest } from '@/entities/dtos/generate-certificate-request'
import { certificateApi } from '@/entities/apis/course-module/certificate.api'
import { courseMutationKeys } from '@/shared/api/query-keys/course-mutation-keys'
import { courseQueryKeys } from '@/shared/api/query-keys/course-query-keys'
import { invalidateKeys } from '@/entities/queries/shared'

export const certificateQueryOptions = {
  // User identity scopes the private cache only; it is never sent to the API.
  getMyCourseCertificates: (sessionUserId: string) =>
    queryOptions({
      queryKey: courseQueryKeys.myCourseCertificates(sessionUserId),
      queryFn: ({ signal }) => certificateApi.getMyCourseCertificates({ signal }),
      enabled: Boolean(sessionUserId),
    }),
  getMine: () =>
    queryOptions({
      queryKey: courseQueryKeys.myCertificates(),
      queryFn: ({ signal }) => certificateApi.getMine({ signal }),
    }),
  getById: (id: number) =>
    queryOptions({
      queryKey: courseQueryKeys.certificateDetail(id),
      queryFn: ({ signal }) => certificateApi.getById(id, { signal }),
      enabled: id > 0,
    }),
  verify: (number: string) =>
    queryOptions({
      queryKey: courseQueryKeys.certificateVerification(number),
      queryFn: ({ signal }) => certificateApi.verify(number, { signal }),
      enabled: number.length > 0,
    }),
} as const

export const certificateMutationOptions = {
  getMyCourseCertificatePdf: () =>
    mutationOptions({
      mutationKey: courseMutationKeys.certificates.getMyCourseCertificatePdf(),
      mutationFn: ({ id, signal }: { id: number; signal?: AbortSignal }) =>
        certificateApi.getMyCourseCertificatePdf(id, { signal }),
      gcTime: 0,
      retry: false,
    }),
  generate: (queryClient: QueryClient) =>
    mutationOptions({
      mutationKey: courseMutationKeys.certificates.generate(),
      mutationFn: (payload: GenerateCertificateRequest) => certificateApi.generate(payload),
      onSuccess: async () => invalidateKeys(queryClient, courseQueryKeys.certificates()),
    }),
  delete: (queryClient: QueryClient) =>
    mutationOptions({
      mutationKey: courseMutationKeys.certificates.delete(),
      mutationFn: (id: number) => certificateApi.delete(id),
      onSuccess: async (_, id) =>
        invalidateKeys(
          queryClient,
          courseQueryKeys.certificates(),
          courseQueryKeys.certificateDetail(id),
        ),
    }),
} as const
